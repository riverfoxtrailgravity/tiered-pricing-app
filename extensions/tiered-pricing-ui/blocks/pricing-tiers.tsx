import { useEffect, useState } from "react";
import "../styles/pricing-tiers.css";

interface PriceTier {
  min_qty: number;
  price: number;
}

interface PricingRule {
  id: string;
  type: "handle" | "tag" | "product_type" | "vendor";
  value: string;
  combine_variants: boolean;
  tiers: PriceTier[];
}

interface ProductData {
  handle: string;
  productType: string;
  vendor: string;
  tags: string[];
}

export default function PricingTiersBlock() {
  const [tiers, setTiers] = useState<PriceTier[] | null>(null);
  const [currentQuantity, setCurrentQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [basePrice, setBasePrice] = useState<number | null>(null);
  const [applicableTier, setApplicableTier] = useState<PriceTier | null>(null);

  useEffect(() => {
    // Fetch pricing data from storefront API
    fetchPricingData();

    // Listen for quantity changes
    setupQuantityListener();
  }, []);

  useEffect(() => {
    if (tiers && currentQuantity > 0) {
      // Find applicable tier based on quantity
      const applicable = calculateTier(currentQuantity, tiers);
      setApplicableTier(applicable);
    }
  }, [currentQuantity, tiers]);

  const fetchPricingData = async () => {
    try {
      setLoading(true);

      // Get product data from page
      const productData = getProductDataFromPage();

      if (!productData) {
        setLoading(false);
        return;
      }

      // Get pricing rules from metafields
      const rules = await getPricingRulesForProduct(productData);

      if (rules && rules.length > 0) {
        // Use first applicable rule's tiers
        setTiers(rules[0].tiers);
        // Get base price (first tier)
        if (rules[0].tiers.length > 0) {
          setBasePrice(rules[0].tiers[0].price);
        }
      }

      setLoading(false);
    } catch (error) {
      console.error("Error fetching pricing data:", error);
      setLoading(false);
    }
  };

  const getProductDataFromPage = (): ProductData | null => {
    try {
      // Extract from page data (this depends on theme structure)
      const productHandle = document
        .querySelector('[data-product-handle]')
        ?.getAttribute("data-product-handle");

      const productType = document
        .querySelector('[data-product-type]')
        ?.getAttribute("data-product-type");

      const productVendor = document
        .querySelector('[data-product-vendor]')
        ?.getAttribute("data-product-vendor");

      const productTags = (
        document.querySelector('[data-product-tags]')?.textContent || ""
      ).split(",").map(t => t.trim());

      if (!productHandle) return null;

      return {
        handle: productHandle,
        productType: productType || "",
        vendor: productVendor || "",
        tags: productTags.filter(t => t),
      };
    } catch (error) {
      console.error("Error extracting product data:", error);
      return null;
    }
  };

  const getPricingRulesForProduct = async (
    product: ProductData
  ): Promise<PricingRule[] | null> => {
    try {
      const response = await fetch("/api/tiered-pricing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          handle: product.handle,
          productType: product.productType,
          vendor: product.vendor,
          tags: product.tags,
        }),
      });

      if (!response.ok) return null;

      const data = await response.json();
      return data.rules;
    } catch (error) {
      console.error("Error fetching rules:", error);
      return null;
    }
  };

  const setupQuantityListener = () => {
    // Listen for quantity input changes
    const quantityInputs = document.querySelectorAll(
      'input[name="quantity"], input[class*="quantity"]'
    );

    const handleQuantityChange = (e: Event) => {
      const input = e.target as HTMLInputElement;
      const qty = parseInt(input.value, 10);
      if (qty > 0) {
        setCurrentQuantity(qty);
      }
    };

    quantityInputs.forEach((input) => {
      input.addEventListener("change", handleQuantityChange);
      input.addEventListener("input", handleQuantityChange);
    });

    // Initial quantity check
    quantityInputs.forEach((input) => {
      const qty = parseInt((input as HTMLInputElement).value, 10);
      if (qty > 0) {
        setCurrentQuantity(qty);
      }
    });

    // Cleanup
    return () => {
      quantityInputs.forEach((input) => {
        input.removeEventListener("change", handleQuantityChange);
        input.removeEventListener("input", handleQuantityChange);
      });
    };
  };

  const calculateTier = (quantity: number, tiersList: PriceTier[]): PriceTier | null => {
    // Find the highest applicable tier
    const sorted = [...tiersList].sort((a, b) => b.min_qty - a.min_qty);
    for (const tier of sorted) {
      if (quantity >= tier.min_qty) {
        return tier;
      }
    }
    return null;
  };

  if (loading || !tiers || tiers.length === 0) {
    return null;
  }

  const savings = basePrice && applicableTier && basePrice > applicableTier.price
    ? ((basePrice - applicableTier.price) / basePrice * 100).toFixed(0)
    : null;

  return (
    <div className="tiered-pricing-block">
      <div className="tiered-pricing-header">
        <h3>Volume Pricing</h3>
        <p className="tiered-pricing-subtitle">Save more when you buy in bulk</p>
      </div>

      <div className="tiered-pricing-table">
        <div className="tiered-pricing-row tiered-pricing-header-row">
          <div className="tiered-pricing-cell">Quantity</div>
          <div className="tiered-pricing-cell">Price Per Unit</div>
          {savings && <div className="tiered-pricing-cell">Savings</div>}
        </div>

        {tiers.map((tier, index) => {
          const isApplicable = applicableTier?.min_qty === tier.min_qty;
          const basePrice_ = tiers[0].price;
          const tierSavings = basePrice_ > tier.price
            ? ((basePrice_ - tier.price) / basePrice_ * 100).toFixed(0)
            : null;

          return (
            <div
              key={index}
              className={`tiered-pricing-row ${isApplicable ? "active" : ""}`}
            >
              <div className="tiered-pricing-cell">
                {tier.min_qty}+ units
              </div>
              <div className="tiered-pricing-cell">
                <span className="tiered-pricing-price">
                  ${tier.price.toFixed(2)}
                </span>
                {index > 0 && (
                  <span className="tiered-pricing-original">
                    ${basePrice_.toFixed(2)}
                  </span>
                )}
              </div>
              {tierSavings && (
                <div className="tiered-pricing-cell">
                  <span className="tiered-pricing-savings">
                    Save {tierSavings}%
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {applicableTier && applicableTier.min_qty > 1 && (
        <div className="tiered-pricing-message">
          <span className="tiered-pricing-emoji">✨</span>
          Your current quantity qualifies for <strong>${applicableTier.price.toFixed(2)}</strong> per unit
          {savings && <span> — Save {savings}%!</span>}
        </div>
      )}

      <p className="tiered-pricing-footer">
        Your volume price updates automatically as you adjust quantity
      </p>
    </div>
  );
}
