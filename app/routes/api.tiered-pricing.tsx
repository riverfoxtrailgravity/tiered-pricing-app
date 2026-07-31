import { json, type ActionFunction } from "@remix-run/node";
import { getPricingRuleForProduct, calculateTierPrice } from "~/utils/pricing";
import type { PricingRule } from "~/utils/metafields";

// Mock data store
const rulesStore = new Map<string, PricingRule>();

export const action: ActionFunction = async ({ request }) => {
  if (request.method !== "POST") {
    return json({ error: "Method not allowed" }, { status: 405 });
  }

  try {
    const body = await request.json();
    const { handle, productType, vendor, tags, quantity } = body;

    if (!handle) {
      return json({ error: "Product handle required" }, { status: 400 });
    }

    // Get all rules
    const rules = Array.from(rulesStore.values());

    // Find applicable rule for product
    const applicableRule = getPricingRuleForProduct(
      {
        handle,
        productType: productType || "",
        vendor: vendor || "",
        tags: tags || [],
      },
      rules
    );

    if (!applicableRule) {
      return json({ rules: null });
    }

    // If quantity is provided, calculate applicable tier
    let applicableTier = null;
    if (quantity && quantity > 0) {
      applicableTier = calculateTierPrice(quantity, applicableRule.tiers);
    }

    return json({
      rules: applicableRule ? [applicableRule] : null,
      applicableTier,
    });
  } catch (error) {
    console.error("API error:", error);
    return json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
};
