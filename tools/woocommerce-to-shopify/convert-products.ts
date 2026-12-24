/**
 * Convertit un export CSV WooCommerce en CSV d'import produits Shopify.
 * Le script ne fait que lire et écrire des fichiers locaux.
 * Par défaut, aucun stock n'est suivi dans Shopify ; --track-stock reprend les quantités WooCommerce.
 *
 * Usage :
 *   pnpm exec tsx tools/woocommerce-to-shopify/convert-products.ts <export-woocommerce.csv> [sortie.csv] [--track-stock]
 */
import { resolve } from "node:path";

import {
  type WcRow,
  printList,
  readWooCommerce,
  writeShopifyCsv,
} from "./shared.ts";

const VENDOR = "Caroline Augier";
const DEFAULT_OUTPUT = "tmp/shopify-products.csv";
const IGNORED_TAGS = new Set(["Type de pièce", "Aucune catégorie"]);
const NO_SHIPPING_CATEGORIES = new Set(["Atelier modelage"]);
const OPTION_NAMES: Record<string, string> = {
  Couleurs: "Couleur",
  Coloris: "Couleur",
};

const SHOPIFY_COLUMNS = [
  "Handle",
  "Title",
  "Body (HTML)",
  "Vendor",
  "Type",
  "Tags",
  "Published",
  "Option1 Name",
  "Option1 Value",
  "Variant SKU",
  "Variant Grams",
  "Variant Inventory Tracker",
  "Variant Inventory Qty",
  "Variant Inventory Policy",
  "Variant Fulfillment Service",
  "Variant Price",
  "Variant Requires Shipping",
  "Variant Taxable",
  "Image Src",
  "Image Position",
  "Image Alt Text",
  "SEO Description",
  "Variant Image",
  "Variant Weight Unit",
  "Status",
] as const;

type ShopifyRow = Record<(typeof SHOPIFY_COLUMNS)[number], string>;

function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function dash(s: string): string {
  return s.replace(/—/g, "-");
}

function toHtml(description: string): string {
  const text = description.replace(/\\n/g, "\n").trim();
  if (/<[a-z][^>]*>/i.test(text)) {
    return text;
  }
  return text
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${escapeHtml(p)}</p>`)
    .join("");
}

const TYPE_PARENT_CATEGORIES = new Set(["Type de pièce", "Décoration"]);

// Le type de produit est la première sous-catégorie de « Type de pièce » ou « Décoration ».
function toProductType(categories: string): string {
  const entries = categories.split(",").map((e) => e.trim());
  for (const entry of entries) {
    const [parent, child] = entry.split(">").map((p) => p.trim());
    if (child && TYPE_PARENT_CATEGORIES.has(parent)) {
      return child;
    }
  }
  return (
    entries.find(
      (e) =>
        e &&
        !e.includes(">") &&
        !IGNORED_TAGS.has(e) &&
        !TYPE_PARENT_CATEGORIES.has(e) &&
        !e.startsWith("Collection") &&
        e !== "Pour les chefs",
    ) ?? ""
  );
}

function toTags(categories: string, labels: string): string[] {
  const tags = new Set<string>();
  for (const entry of [...categories.split(","), ...labels.split(",")]) {
    const leaf = entry.split(">").pop()?.trim() ?? "";
    if (leaf && !IGNORED_TAGS.has(leaf)) {
      tags.add(leaf);
    }
  }
  return [...tags];
}

function splitImages(value: string): string[] {
  return value
    .split(",")
    .map((u) => u.trim())
    .filter(Boolean);
}

function inventory(
  row: WcRow,
  trackStock: boolean,
): { tracker: string; qty: string; policy: string } {
  if (!trackStock) {
    return { tracker: "", qty: "", policy: "deny" };
  }
  if (row["Stock"] !== "") {
    return { tracker: "shopify", qty: row["Stock"], policy: "deny" };
  }
  switch (row["En stock ?"]) {
    case "0":
      return { tracker: "shopify", qty: "0", policy: "deny" };
    case "backorder":
      return { tracker: "shopify", qty: "0", policy: "continue" };
    default:
      return { tracker: "", qty: "", policy: "deny" };
  }
}

// Dans l'export, les poids inférieurs à 10 sont en réalité des kg (ex. 0.5). Shopify attend des grammes.
function toWeight(value: string): { grams: string; unit: "g" | "kg" } {
  const number = Number(value.replace(",", "."));
  if (!value || Number.isNaN(number)) {
    return { grams: "", unit: "g" };
  }
  return number < 10
    ? { grams: String(Math.round(number * 1000)), unit: "kg" }
    : { grams: String(number), unit: "g" };
}

function mostCommonPrice(prices: string[]): string | undefined {
  const counts = new Map<string, number>();
  for (const p of prices) {
    counts.set(p, (counts.get(p) ?? 0) + 1);
  }
  return [...counts.entries()].sort(
    (a, b) => b[1] - a[1] || Number(a[0]) - Number(b[0]),
  )[0]?.[0];
}

interface Report {
  products: number;
  variants: number;
  skippedVariants: string[];
  filledPrices: string[];
  missingPrices: string[];
  skippedProducts: string[];
  tags: Set<string>;
}

function convert(rows: WcRow[], trackStock: boolean) {
  const report: Report = {
    products: 0,
    variants: 0,
    skippedVariants: [],
    filledPrices: [],
    missingPrices: [],
    skippedProducts: [],
    tags: new Set(),
  };
  const variationsByParent = new Map<string, WcRow[]>();
  for (const r of rows) {
    if (r["Type"] !== "variation") {
      continue;
    }
    const parentId = r["Parent"].replace(/^id:/, "");
    variationsByParent.set(parentId, [
      ...(variationsByParent.get(parentId) ?? []),
      r,
    ]);
  }

  const handles = new Set<string>();
  const output: ShopifyRow[] = [];

  for (const product of rows) {
    if (product["Type"] === "variation") {
      continue;
    }

    const isVariable = product["Type"] === "variable";
    // Une variation non publiée sur WooCommerce n'est pas visible : on ne l'importe pas.
    const variations = isVariable
      ? (variationsByParent.get(product["ID"]) ?? []).filter((v) => {
          if (v["Publié"] === "1") {
            return true;
          }
          report.skippedVariants.push(v["Nom"]);
          return false;
        })
      : [];
    if (isVariable && variations.length === 0) {
      report.skippedProducts.push(product["Nom"]);
      continue;
    }

    const baseHandle = slugify(product["Nom"]);
    let handle = baseHandle;
    for (let n = 2; handles.has(handle); n++) {
      handle = `${baseHandle}-${n}`;
    }
    handles.add(handle);

    const tagList = toTags(product["Catégories"], product["Étiquettes"]);
    tagList.forEach((t) => report.tags.add(t));
    const noShipping = product["Catégories"]
      .split(",")
      .some((c) => NO_SHIPPING_CATEGORIES.has(c.trim()));
    const status = product["Publié"] === "1" ? "active" : "draft";

    const optionName = isVariable
      ? (OPTION_NAMES[product["Nom de l’attribut 1"]] ??
        product["Nom de l’attribut 1"])
      : "Title";

    const knownPrices = variations.map((v) => v["Prix normal"]).filter(Boolean);
    const fallbackPrice =
      mostCommonPrice(knownPrices) ?? product["Prix normal"];

    const variants = (isVariable ? variations : [product]).map((v) => {
      let price = v["Prix normal"];
      if (!price) {
        price = fallbackPrice;
        if (price) {
          report.filledPrices.push(`${v["Nom"]} → ${price}`);
        } else {
          report.missingPrices.push(v["Nom"]);
        }
      }
      return {
        optionValue: isVariable
          ? v["Valeur(s) de l’attribut 1"]
          : "Default Title",
        price,
        weight: toWeight(v["Poids (g)"] || product["Poids (g)"]),
        image: isVariable ? (splitImages(v["Images"])[0] ?? "") : "",
        ...inventory(v, trackStock),
      };
    });

    const images = splitImages(product["Images"]);
    for (const v of variants) {
      if (v.image && !images.includes(v.image)) {
        images.push(v.image);
      }
    }

    const body = dash(
      toHtml(product["Description"] || product["Description courte"]),
    );

    const rowCount = Math.max(variants.length, images.length);
    for (let i = 0; i < rowCount; i++) {
      const variant = variants[i];
      const row = Object.fromEntries(
        SHOPIFY_COLUMNS.map((c) => [c, ""]),
      ) as ShopifyRow;
      row["Handle"] = handle;
      if (i === 0) {
        row["Title"] = dash(product["Nom"]);
        row["Body (HTML)"] = body;
        row["Vendor"] = VENDOR;
        row["Type"] = toProductType(product["Catégories"]);
        row["Tags"] = tagList.join(", ");
        row["Published"] = status === "active" ? "TRUE" : "FALSE";
        row["SEO Description"] = dash(product["Méta : _yoast_wpseo_metadesc"]);
        row["Status"] = status;
        row["Option1 Name"] = optionName;
      }
      if (variant) {
        row["Option1 Value"] = variant.optionValue;
        row["Variant Grams"] = variant.weight.grams;
        row["Variant Inventory Tracker"] = variant.tracker;
        row["Variant Inventory Qty"] = variant.qty;
        row["Variant Inventory Policy"] = variant.policy;
        row["Variant Fulfillment Service"] = "manual";
        row["Variant Price"] = variant.price;
        row["Variant Requires Shipping"] = noShipping ? "FALSE" : "TRUE";
        row["Variant Taxable"] = "TRUE";
        row["Variant Image"] = variant.image;
        row["Variant Weight Unit"] = variant.weight.unit;
        report.variants++;
      }
      if (images[i]) {
        row["Image Src"] = images[i];
        row["Image Position"] = String(i + 1);
        row["Image Alt Text"] = dash(product["Nom"]);
      }
      output.push(row);
    }
    report.products++;
  }
  return { output, report };
}

function main() {
  const args = process.argv.slice(2);
  const trackStock = args.includes("--track-stock");
  const [input, outputArg] = args.filter((a) => !a.startsWith("--"));
  if (!input) {
    console.error(
      "Usage : tsx convert-products.ts <export-woocommerce.csv> [sortie.csv] [--track-stock]",
    );
    process.exit(1);
  }
  const outputPath = resolve(outputArg ?? DEFAULT_OUTPUT);
  const { output, report } = convert(
    readWooCommerce(resolve(input)),
    trackStock,
  );

  writeShopifyCsv(outputPath, SHOPIFY_COLUMNS, output);

  console.log(`Fichier écrit : ${outputPath}`);
  console.log(
    `${report.products} produits, ${report.variants} variantes, ${output.length} lignes CSV`,
  );
  printList("Variations non publiées ignorées", report.skippedVariants);
  printList("Prix complétés", report.filledPrices);
  printList("Prix introuvables", report.missingPrices);
  printList(
    "Produits ignorés (aucune variation publiée)",
    report.skippedProducts,
  );
  printList("Tags générés", [...report.tags]);
}

main();
