import Papa from "papaparse";
import type { PricingRule, PriceTier } from "./metafields";
import { createNewRule } from "./metafields";

export interface CSVRow {
  handle: string;
  combined: string;
  [key: string]: string;
}

export interface ParsedCSVData {
  rules: PricingRule[];
  errors: ParseError[];
}

export interface ParseError {
  row: number;
  error: string;
  data?: CSVRow;
}

export function parseCSV(csvContent: string): ParsedCSVData {
  const results = Papa.parse<CSVRow>(csvContent, {
    header: true,
    skipEmptyLines: true,
    dynamicTyping: false,
  });

  const rules: PricingRule[] = [];
  const errors: ParseError[] = [];

  if (results.errors && results.errors.length > 0) {
    results.errors.forEach((error, index) => {
      errors.push({
        row: index + 2,
        error: error.message,
      });
    });
    return { rules, errors };
  }

  results.data.forEach((row, index) => {
    const lineNumber = index + 2; // +2 because index starts at 0 and line 1 is header

    // Validate required fields
    if (!row.handle || !row.handle.trim()) {
      errors.push({
        row: lineNumber,
        error: "Missing handle",
        data: row,
      });
      return;
    }

    // Parse tiers from row
    const tiers = parseTiersFromRow(row);

    if (tiers.length === 0) {
      errors.push({
        row: lineNumber,
        error: "No price tiers found. Expected qty_1, price_1, qty_2, price_2, etc.",
        data: row,
      });
      return;
    }

    // Validate tier data
    const tierErrors = validateTiers(tiers);
    if (tierErrors.length > 0) {
      errors.push({
        row: lineNumber,
        error: tierErrors.join("; "),
        data: row,
      });
      return;
    }

    // Determine if combining variants
    const combine_variants =
      row.combined?.toUpperCase() === "Y" || row.combined?.toUpperCase() === "YES";

    try {
      const rule = createNewRule("handle", row.handle.trim(), combine_variants, tiers);
      rules.push(rule);
    } catch (error) {
      errors.push({
        row: lineNumber,
        error: `Failed to create rule: ${error instanceof Error ? error.message : "Unknown error"}`,
        data: row,
      });
    }
  });

  return { rules, errors };
}

function parseTiersFromRow(row: CSVRow): PriceTier[] {
  const tiers: PriceTier[] = [];
  let tierIndex = 1;

  while (true) {
    const qtyKey = `qty_${tierIndex}`;
    const priceKey = `price_${tierIndex}`;

    if (!(qtyKey in row) || !(priceKey in row)) {
      break;
    }

    const qtyStr = row[qtyKey]?.trim();
    const priceStr = row[priceKey]?.trim();

    if (!qtyStr || !priceStr) {
      break;
    }

    const qty = parseFloat(qtyStr);
    const price = parseFloat(priceStr);

    if (!isNaN(qty) && !isNaN(price) && qty > 0 && price > 0) {
      tiers.push({
        min_qty: Math.floor(qty),
        price: parseFloat(price.toFixed(2)),
      });
    }

    tierIndex++;
  }

  return tiers.sort((a, b) => a.min_qty - b.min_qty);
}

function validateTiers(tiers: PriceTier[]): string[] {
  const errors: string[] = [];

  if (!tiers || tiers.length === 0) {
    return ["No valid price tiers found"];
  }

  // Check first tier
  if (tiers[0].min_qty !== 1) {
    errors.push("First tier must have minimum quantity of 1");
  }

  // Check for duplicates and proper ordering
  for (let i = 1; i < tiers.length; i++) {
    if (tiers[i].min_qty <= tiers[i - 1].min_qty) {
      errors.push("Tier quantities must be unique and in ascending order");
      break;
    }
  }

  // Check prices
  tiers.forEach((tier, index) => {
    if (tier.price <= 0) {
      errors.push(`Tier ${index + 1} has invalid price`);
    }
  });

  return errors;
}

export function generateCSVTemplate(): string {
  const headers = ["handle", "combined", "qty_1", "price_1", "qty_2", "price_2"];
  const exampleRow = ["product-handle-1", "Y", "1", "10.00", "24", "9.00"];

  return [headers.join(","), exampleRow.join(",")].join("\n");
}
