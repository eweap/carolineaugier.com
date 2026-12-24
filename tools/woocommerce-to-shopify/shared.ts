/**
 * Utilitaires communs aux scripts de conversion WooCommerce → Shopify :
 * lecture et écriture de CSV, affichage du récapitulatif.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

export type WcRow = Record<string, string>;

export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          quoted = false;
        }
      } else {
        field += c;
      }
    } else if (c === '"') {
      quoted = true;
    } else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") {
        i++;
      }
      row.push(field);
      field = "";
      rows.push(row);
      row = [];
    } else {
      field += c;
    }
  }
  if (field !== "" || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => r.length > 1 || (r[0] ?? "") !== "");
}

export function toCsv(rows: string[][]): string {
  return rows
    .map((r) =>
      r
        .map((v) => (/[",\r\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v))
        .join(","),
    )
    .join("\n");
}

// Les en-têtes WooCommerce contiennent des espaces insécables et des espaces finaux.
function normalizeHeader(h: string): string {
  return h.replace(/\u00a0/g, " ").trim();
}

export function readWooCommerce(path: string): WcRow[] {
  const text = readFileSync(path, "utf-8").replace(/^\uFEFF/, "");
  const [header, ...lines] = parseCsv(text);
  const keys = header.map(normalizeHeader);
  return lines.map((line) =>
    Object.fromEntries(keys.map((k, i) => [k, (line[i] ?? "").trim()])),
  );
}

export function requireColumns(
  rows: WcRow[],
  columns: readonly string[],
  label: string,
) {
  const present = new Set(Object.keys(rows[0] ?? {}));
  const missing = columns.filter((c) => !present.has(c));
  if (missing.length > 0) {
    console.error(`Colonnes manquantes dans ${label} : ${missing.join(", ")}`);
    process.exit(1);
  }
}

export function writeShopifyCsv<C extends string>(
  path: string,
  columns: readonly C[],
  rows: Record<C, string>[],
) {
  mkdirSync(dirname(path), { recursive: true });
  const csv = toCsv([
    [...columns],
    ...rows.map((r) => columns.map((c) => r[c])),
  ]);
  writeFileSync(path, `${csv}\n`, "utf-8");
}

export function printList(title: string, items: string[]) {
  console.log(`\n${title} (${items.length})${items.length ? " :" : ""}`);
  items.forEach((item) => console.log(`  - ${item}`));
}
