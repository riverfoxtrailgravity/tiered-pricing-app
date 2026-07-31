import type { PricingRule, PriceTier } from "./metafields";

export interface Product {
  handle: string;
  productType: string;
  vendor: string;
  tags: string[];
}

export function getPricingRuleForProduct(
  product: Product,
  rules: PricingRule[]
): PricingRule | null {
  // Sort rules by priority (highest first)
  const prioritizedRules = rules.sort((a, b) => {
    const priorityMap: Record<string, number> = {
      handle: 4,
      tag: 3,
      product_type: 2,
      vendor: 1,
    };
    return (priorityMap[b.type] || 0) - (priorityMap[a.type] || 0);
  });

  for (const rule of prioritizedRules) {
    if (matchesRule(product, rule)) {
      return rule;
    }
  }

  return null;
}

function matchesRule(product: Product, rule: PricingRule): boolean {
  switch (rule.type) {
    case "handle":
      return product.handle === rule.value;
    case "tag":
      return product.tags.some(
        (tag) => tag.toLowerCase() === rule.value.toLowerCase()
      );
    case "product_type":
      return product.productType === rule.value;
    case "vendor":
      return product.vendor === rule.value;
    default:
      return false;
  }
}

export function calculateTierPrice(
  quantity: number,
  tiers: PriceTier[]
): PriceTier | null {
  if (!tiers || tiers.length === 0) {
    return null;
  }

  // Sort tiers by minimum quantity in descending order
  const sortedTiers = [...tiers].sort((a, b) => b.min_qty - a.min_qty);

  for (const tier of sortedTiers) {
    if (quantity >= tier.min_qty) {
      return tier;
    }
  }

  return null;
}

export function getApplicableTiers(baseTiers: PriceTier[]): PriceTier[] {
  // Return all tiers, sorted by minimum quantity
  return [...baseTiers].sort((a, b) => a.min_qty - b.min_qty);
}

export function calculateCombinedVariantQuantity(
  variantQuantities: number[],
  combineVariants: boolean
): number {
  if (!combineVariants) {
    return 0; // Should use individual variant quantity instead
  }

  return variantQuantities.reduce((sum, qty) => sum + qty, 0);
}
