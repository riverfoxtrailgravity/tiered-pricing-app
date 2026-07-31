import { v4 as uuidv4 } from "uuid";

export interface PriceTier {
  min_qty: number;
  price: number;
}

export interface PricingRule {
  id: string;
  type: "handle" | "tag" | "product_type" | "vendor";
  value: string;
  combine_variants: boolean;
  tiers: PriceTier[];
  priority: number;
  created_at: string;
  updated_at: string;
}

export interface PricingRulesMetafield {
  rules: PricingRule[];
}

export function createNewRule(
  type: PricingRule["type"],
  value: string,
  combine_variants: boolean,
  tiers: PriceTier[]
): PricingRule {
  const now = new Date().toISOString();
  return {
    id: uuidv4(),
    type,
    value,
    combine_variants,
    tiers: tiers.sort((a, b) => a.min_qty - b.min_qty),
    priority: 0,
    created_at: now,
    updated_at: now,
  };
}

export function validateRule(rule: PricingRule): string[] {
  const errors: string[] = [];

  if (!rule.value || rule.value.trim() === "") {
    errors.push("Rule value is required");
  }

  if (!rule.tiers || rule.tiers.length === 0) {
    errors.push("At least one price tier is required");
  }

  if (rule.tiers.length > 0) {
    // Check that first tier starts at 1
    if (rule.tiers[0].min_qty !== 1) {
      errors.push("First tier must have minimum quantity of 1");
    }

    // Check for duplicate quantities
    const quantities = rule.tiers.map((t) => t.min_qty);
    const uniqueQuantities = new Set(quantities);
    if (uniqueQuantities.size !== quantities.length) {
      errors.push("Duplicate minimum quantities found in tiers");
    }

    // Check that quantities are ascending
    for (let i = 1; i < rule.tiers.length; i++) {
      if (rule.tiers[i].min_qty <= rule.tiers[i - 1].min_qty) {
        errors.push("Tier quantities must be in ascending order");
      }
    }

    // Check valid prices
    rule.tiers.forEach((tier, index) => {
      if (isNaN(tier.price) || tier.price <= 0) {
        errors.push(`Tier ${index + 1} has invalid price`);
      }
      if (isNaN(tier.min_qty) || tier.min_qty < 1) {
        errors.push(`Tier ${index + 1} has invalid minimum quantity`);
      }
    });
  }

  return errors;
}

export function validateUniqueHandles(
  rules: PricingRule[],
  newRule: PricingRule
): string | null {
  if (newRule.type === "handle") {
    const existingHandle = rules.find(
      (r) => r.type === "handle" && r.value === newRule.value && r.id !== newRule.id
    );
    if (existingHandle) {
      return `A handle rule for "${newRule.value}" already exists`;
    }
  }
  return null;
}

export function parseMetafieldValue(value: string | null): PricingRulesMetafield {
  if (!value) {
    return { rules: [] };
  }
  try {
    return JSON.parse(value);
  } catch (error) {
    return { rules: [] };
  }
}

export function stringifyMetafieldValue(data: PricingRulesMetafield): string {
  return JSON.stringify(data);
}

export function calculatePriority(rule: PricingRule): number {
  const priorityMap: Record<string, number> = {
    handle: 4,
    tag: 3,
    product_type: 2,
    vendor: 1,
  };
  return priorityMap[rule.type] || 0;
}
