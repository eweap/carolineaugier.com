/**
 * Convertit le rapport clients et l'export des commandes WooCommerce en CSV d'import clients Shopify.
 * Le script ne fait que lire et écrire des fichiers locaux, et n'affiche que des compteurs
 * (jamais de données personnelles en clair : les emails sont masqués).
 *
 * Usage :
 *   pnpm exec tsx tools/woocommerce-to-shopify/convert-customers.ts <rapport-clients.csv> <commandes.csv> [sortie.csv]
 *
 * Les téléphones ambigus ne sont pas importés. Pour les corriger, créer tmp/phone-overrides.json
 * (ignoré par git) : { "email@exemple.fr": "+33612345678" } puis relancer le script.
 * Pour exclure des clients, lister leurs emails (un par ligne) dans tmp/exclude-emails.txt.
 *
 * Les villes françaises sont comparées localement au référentiel officiel des communes
 * (tmp/communes-fr.json, jeu de données public, aucune donnée client envoyée) :
 *   curl -o tmp/communes-fr.json "https://geo.api.gouv.fr/communes?fields=nom,codesPostaux&format=json"
 */
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

import {
  type WcRow,
  printList,
  readWooCommerce,
  requireColumns,
  writeShopifyCsv,
} from "./shared.ts";

const DEFAULT_OUTPUT = "tmp/shopify-customers.csv";
const PHONE_OVERRIDES_PATH = "tmp/phone-overrides.json";
const EXCLUDED_EMAILS_PATH = "tmp/exclude-emails.txt";
const COMMUNES_PATH = "tmp/communes-fr.json";
const BASE_TAG = "woocommerce";
const ACCOUNT_TAG = "woocommerce-compte";
const GUEST_TAG = "woocommerce-invite";
const ADMIN_ROLE = /^administrat/i;
const LOWERCASE_CITY_WORDS = new Set([
  "de",
  "du",
  "des",
  "la",
  "le",
  "les",
  "sur",
  "sous",
  "en",
  "et",
  "aux",
  "au",
  "d",
  "l",
  "lès",
  "lez",
]);

const SHOPIFY_COLUMNS = [
  "First Name",
  "Last Name",
  "Email",
  "Accepts Email Marketing",
  "Default Address Company",
  "Default Address Address1",
  "Default Address Address2",
  "Default Address City",
  "Default Address Province Code",
  "Default Address Country Code",
  "Default Address Zip",
  "Default Address Phone",
  "Phone",
  "Accepts SMS Marketing",
  "Accepts WhatsApp Marketing",
  "Tags",
  "Note",
  "Tax Exempt",
] as const;

const REPORT_COLUMNS = [
  "Nom",
  "Identifiant",
  "E-mail",
  "Commandes",
  "Pays/région",
  "Ville",
  "Région",
  "Code postal",
  "Téléphone de facturation",
  "Téléphone de livraison",
  "Rôle",
] as const;

const ORDER_COLUMNS = [
  "Numéro de commande",
  "ID du client",
  "E-mail (Facturation)",
  "Prénom (Facturation)",
  "Nom de famille (Facturation)",
  "Téléphone (Facturation)",
  "Adresse 1 & 2 (Facturation)",
  "Ville (Facturation)",
  "Code de l’état (Facturation)",
  "Code postal (Facturation)",
  "Code du pays (Facturation)",
  "Adresse 1 & 2 (Livraison)",
  "Ville (Livraison)",
  "Code de l’état (Livraison)",
  "Code postal (Livraison)",
  "Code du pays (Livraison)",
] as const;

type ShopifyRow = Record<(typeof SHOPIFY_COLUMNS)[number], string>;

interface Address {
  address1: string;
  city: string;
  province: string;
  country: string;
  zip: string;
}

const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

function maskEmail(email: string): string {
  const [local = "", domain = ""] = email.split("@");
  const dot = domain.lastIndexOf(".");
  return `${local[0] ?? ""}***@${domain[0] ?? ""}***${dot >= 0 ? domain.slice(dot) : ""}`;
}

// Majuscule initiale à chaque mot, sauf les particules (de, du, sur, en…) hors premier mot.
function formatCity(city: string): string {
  if (!/\p{L}/u.test(city)) {
    return city;
  }
  let first = true;
  return city
    .toLowerCase()
    .split(/([\s'’-]+)/)
    .map((token) => {
      if (/^[\s'’-]+$/.test(token) || token === "") {
        return token;
      }
      const keepLower = !first && LOWERCASE_CITY_WORDS.has(token);
      first = false;
      return keepLower ? token : token[0].toUpperCase() + token.slice(1);
    })
    .join("");
}

// Les noms tout en minuscules ou tout en majuscules reçoivent une majuscule initiale par mot.
function formatName(name: string): string {
  if (name !== name.toLowerCase() && name !== name.toUpperCase()) {
    return name;
  }
  return name
    .toLowerCase()
    .replace(
      /(^|[\s'’-])(\p{L})/gu,
      (_, sep: string, letter: string) => sep + letter.toUpperCase(),
    );
}

// Shopify attend le code de région sans préfixe de pays (« ON », pas « CA-ON »).
function formatProvince(province: string, country: string): string {
  const prefix = `${country}-`;
  return country && province.startsWith(prefix)
    ? province.slice(prefix.length)
    : province;
}

type PhoneResult = { phone: string } | { ambiguous: true };

function normalizePhone(raw: string, country: string): PhoneResult {
  const cleaned = raw.replace(/[\s.\-()]/g, "");
  if (/^00[1-9]\d{7,14}$/.test(cleaned)) {
    return { phone: `+${cleaned.slice(2)}` };
  }
  if (/^\+[1-9]\d{7,14}$/.test(cleaned) && !cleaned.startsWith("+330")) {
    return { phone: cleaned };
  }
  if (country === "FR" && /^0[1-9]\d{8}$/.test(cleaned)) {
    return { phone: `+33${cleaned.slice(1)}` };
  }
  return { ambiguous: true };
}

function loadPhoneOverrides(): Record<string, string> {
  const path = resolve(PHONE_OVERRIDES_PATH);
  if (!existsSync(path)) {
    return {};
  }
  const entries = Object.entries(
    JSON.parse(readFileSync(path, "utf-8")) as Record<string, string>,
  );
  for (const [email, phone] of entries) {
    if (!/^\+[1-9]\d{7,14}$/.test(phone)) {
      console.error(
        `Téléphone invalide dans ${PHONE_OVERRIDES_PATH} pour ${maskEmail(email)}`,
      );
      process.exit(1);
    }
  }
  return Object.fromEntries(
    entries.map(([email, phone]) => [email.trim().toLowerCase(), phone]),
  );
}

function loadExcludedEmails(): Set<string> {
  const path = resolve(EXCLUDED_EMAILS_PATH);
  if (!existsSync(path)) {
    return new Set();
  }
  return new Set(
    readFileSync(path, "utf-8")
      .split(/\r?\n/)
      .map((line) => line.trim().toLowerCase())
      .filter(Boolean),
  );
}

type Communes = Map<string, string[]>;

function loadCommunes(): Communes | null {
  const path = resolve(COMMUNES_PATH);
  if (!existsSync(path)) {
    return null;
  }
  const communes = JSON.parse(readFileSync(path, "utf-8")) as {
    nom: string;
    codesPostaux: string[];
  }[];
  const byZip: Communes = new Map();
  for (const { nom, codesPostaux } of communes) {
    for (const zip of codesPostaux) {
      byZip.set(zip, [...(byZip.get(zip) ?? []), nom]);
    }
  }
  return byZip;
}

// Compare sans accents, casse, tirets ni apostrophes ; « St » / « Ste » deviennent « Saint » / « Sainte ».
function normalizeCityKey(city: string): string {
  return city
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[-'’]+/g, " ")
    .replace(/\bste?\b/g, (m) => (m === "st" ? "saint" : "sainte"))
    .replace(/\s+/g, " ")
    .trim();
}

function editDistance(a: string, b: string): number {
  let previous = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const current = [i];
    for (let j = 1; j <= b.length; j++) {
      current.push(
        Math.min(
          previous[j] + 1,
          current[j - 1] + 1,
          previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
        ),
      );
    }
    previous = current;
  }
  return previous[b.length];
}

// Nom officiel de la commune du code postal qui correspond à la ville saisie (fautes légères tolérées).
// Si aucune ne correspond mais que le code postal n'a qu'une commune, c'est elle.
// Sinon on ne remplace rien : le cas est signalé.
function findOfficialCity(
  city: string,
  zip: string,
  communes: Communes,
): string | null {
  const candidates = communes.get(zip) ?? [];
  const key = normalizeCityKey(city);
  const tolerance = key.length < 8 ? 1 : 2;
  let best: { name: string; distance: number } | null = null;
  for (const name of candidates) {
    const distance = editDistance(normalizeCityKey(name), key);
    if (distance <= tolerance && (!best || distance < best.distance)) {
      best = { name, distance };
    }
  }
  return best?.name ?? (candidates.length === 1 ? candidates[0] : null);
}

function orderNumber(order: WcRow): number {
  return Number(order["Numéro de commande"].replace(/\D/g, "")) || 0;
}

function groupOrdersByEmail(orders: WcRow[]): Map<string, WcRow[]> {
  const byEmail = new Map<string, WcRow[]>();
  for (const order of orders) {
    const email = order["E-mail (Facturation)"].toLowerCase();
    if (!email) {
      continue;
    }
    byEmail.set(email, [...(byEmail.get(email) ?? []), order]);
  }
  for (const list of byEmail.values()) {
    list.sort((a, b) => orderNumber(b) - orderNumber(a));
  }
  return byEmail;
}

// Adresse de livraison de la dernière commande si elle existe, sinon facturation.
function addressFromOrder(order: WcRow): {
  address: Address;
  fromShipping: boolean;
} {
  const fromShipping = order["Adresse 1 & 2 (Livraison)"] !== "";
  const side = fromShipping ? "Livraison" : "Facturation";
  const country = order[`Code du pays (${side})`];
  return {
    fromShipping,
    address: {
      address1: order[`Adresse 1 & 2 (${side})`],
      city: order[`Ville (${side})`],
      province: order[`Code de l’état (${side})`],
      country,
      zip: order[`Code postal (${side})`],
    },
  };
}

interface ConvertOptions {
  phoneOverrides: Record<string, string>;
  excludedEmails: Set<string>;
  communes: Communes | null;
}

function convert(
  reportRows: WcRow[],
  orderRows: WcRow[],
  options: ConvertOptions,
) {
  const { phoneOverrides, excludedEmails, communes } = options;
  const ordersByEmail = groupOrdersByEmail(orderRows);
  const report = {
    read: reportRows.length,
    admins: 0,
    excluded: 0,
    invalidEmails: [] as string[],
    merged: 0,
    accounts: 0,
    guests: 0,
    withOrder: 0,
    withoutOrder: 0,
    addressFromShipping: 0,
    addressFromBilling: 0,
    addressFromReport: 0,
    citiesFormatted: 0,
    citiesOfficial: 0,
    citiesUnmatched: [] as string[],
    phonesNormalized: 0,
    phonesOverridden: 0,
    phonesMissing: 0,
    phonesAmbiguous: [] as string[],
    longNames: [] as string[],
    missingOrders: [] as string[],
  };

  const eligible: WcRow[] = [];
  for (const row of reportRows) {
    if (ADMIN_ROLE.test(row["Rôle"])) {
      report.admins++;
    } else if (!EMAIL_PATTERN.test(row["E-mail"])) {
      report.invalidEmails.push(
        row["E-mail"] === "" ? "(vide)" : maskEmail(row["E-mail"]),
      );
    } else if (excludedEmails.has(row["E-mail"].toLowerCase())) {
      report.excluded++;
    } else {
      eligible.push(row);
    }
  }

  // Doublon d'email : on garde la ligne avec compte, puis celle qui a le plus de commandes.
  const byEmail = new Map<string, WcRow>();
  function score(row: WcRow) {
    return (row["Identifiant"] ? 1000 : 0) + Number(row["Commandes"] || 0);
  }
  for (const row of eligible) {
    const email = row["E-mail"].toLowerCase();
    const existing = byEmail.get(email);
    if (existing) {
      report.merged++;
    }
    if (!existing || score(row) > score(existing)) {
      byEmail.set(email, row);
    }
  }

  const output: ShopifyRow[] = [];
  for (const [email, row] of byEmail) {
    const orders = ordersByEmail.get(email) ?? [];
    const latest = orders[0];
    const isAccount =
      row["Identifiant"] !== "" ||
      orders.some((o) => !["", "0"].includes(o["ID du client"]));

    let firstName = latest?.["Prénom (Facturation)"] ?? "";
    let lastName = latest?.["Nom de famille (Facturation)"] ?? "";
    if (!firstName || !lastName) {
      const [first = "", ...rest] = row["Nom"].split(/\s+/).filter(Boolean);
      firstName = first;
      lastName = rest.join(" ");
      if (rest.length >= 2 || !lastName) {
        report.longNames.push(maskEmail(email));
      }
    }

    let address: Address;
    if (latest) {
      const picked = addressFromOrder(latest);
      address = picked.address;
      if (picked.fromShipping) {
        report.addressFromShipping++;
      } else {
        report.addressFromBilling++;
      }
      report.withOrder++;
    } else {
      address = {
        address1: "",
        city: row["Ville"],
        province: row["Région"],
        country: row["Pays/région"],
        zip: row["Code postal"],
      };
      report.addressFromReport++;
      report.withoutOrder++;
      if (Number(row["Commandes"] || 0) > 0) {
        report.missingOrders.push(maskEmail(email));
      }
    }

    let city = formatCity(address.city);
    if (communes && address.country === "FR") {
      const official = findOfficialCity(address.city, address.zip, communes);
      if (official) {
        city = official;
        report.citiesOfficial++;
      } else {
        report.citiesUnmatched.push(`${city} (${address.zip})`);
      }
    }
    if (city !== address.city) {
      report.citiesFormatted++;
    }

    const rawPhone =
      latest?.["Téléphone (Facturation)"] ||
      row["Téléphone de facturation"] ||
      row["Téléphone de livraison"];
    let phone = "";
    if (phoneOverrides[email]) {
      phone = phoneOverrides[email];
      report.phonesOverridden++;
    } else if (!rawPhone) {
      report.phonesMissing++;
    } else {
      const result = normalizePhone(
        rawPhone,
        address.country || row["Pays/région"],
      );
      if ("phone" in result) {
        phone = result.phone;
        report.phonesNormalized++;
      } else {
        report.phonesAmbiguous.push(maskEmail(email));
      }
    }

    if (isAccount) {
      report.accounts++;
    } else {
      report.guests++;
    }

    output.push({
      "First Name": formatName(firstName),
      "Last Name": formatName(lastName),
      Email: email,
      "Accepts Email Marketing": "no",
      "Default Address Company": "",
      "Default Address Address1": address.address1,
      "Default Address Address2": "",
      "Default Address City": city,
      "Default Address Province Code": formatProvince(
        address.province,
        address.country,
      ),
      "Default Address Country Code": address.country,
      "Default Address Zip": address.zip,
      "Default Address Phone": "",
      Phone: phone,
      "Accepts SMS Marketing": "no",
      "Accepts WhatsApp Marketing": "no",
      Tags: [BASE_TAG, isAccount ? ACCOUNT_TAG : GUEST_TAG].join(","),
      Note: "",
      "Tax Exempt": "no",
    });
  }
  return { output, report };
}

function main() {
  const [reportPath, ordersPath, outputArg] = process.argv.slice(2);
  if (!reportPath || !ordersPath) {
    console.error(
      "Usage : tsx convert-customers.ts <rapport-clients.csv> <commandes.csv> [sortie.csv]",
    );
    process.exit(1);
  }
  const reportRows = readWooCommerce(resolve(reportPath));
  const orderRows = readWooCommerce(resolve(ordersPath));
  requireColumns(reportRows, REPORT_COLUMNS, "le rapport clients");
  requireColumns(orderRows, ORDER_COLUMNS, "l’export des commandes");

  const outputPath = resolve(outputArg ?? DEFAULT_OUTPUT);
  const communes = loadCommunes();
  if (!communes) {
    console.warn(
      `Référentiel des communes absent (${COMMUNES_PATH}) : villes non vérifiées.`,
    );
  }
  const { output, report } = convert(reportRows, orderRows, {
    phoneOverrides: loadPhoneOverrides(),
    excludedEmails: loadExcludedEmails(),
    communes,
  });
  writeShopifyCsv(outputPath, SHOPIFY_COLUMNS, output);

  console.log(`Fichier écrit : ${outputPath}`);
  console.log(
    `${report.read} clients lus, ${output.length} importés (${report.accounts} comptes, ${report.guests} invités)`,
  );
  console.log(
    `Administrateurs exclus : ${report.admins}, clients exclus par fichier : ${report.excluded}`,
  );
  console.log(`Doublons d'email fusionnés : ${report.merged}`);
  console.log(
    `Avec commande : ${report.withOrder} (adresse de livraison : ${report.addressFromShipping}, de facturation : ${report.addressFromBilling}) ; sans commande, ville/code postal/pays seulement : ${report.withoutOrder}`,
  );
  console.log(
    `Villes modifiées : ${report.citiesFormatted} (nom officiel retrouvé : ${report.citiesOfficial})`,
  );
  console.log(
    `Téléphones : ${report.phonesNormalized} normalisés, ${report.phonesOverridden} corrigés à la main, ${report.phonesMissing} absents`,
  );
  printList("Emails invalides ignorés", report.invalidEmails);
  printList(
    "Villes sans commune correspondante au code postal (mises en forme seulement)",
    report.citiesUnmatched,
  );
  printList("Téléphones ambigus (non importés)", report.phonesAmbiguous);
  printList(
    "Noms à vérifier (3 mots ou plus, ou nom manquant)",
    report.longNames,
  );
  printList(
    "Clients avec commandes dans le rapport mais absentes de l’export",
    report.missingOrders,
  );
}

main();
