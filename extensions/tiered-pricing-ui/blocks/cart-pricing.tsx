import { useEffect, useState } from "react";
import "../styles/cart-pricing.css";

interface CartItem {
  id: string;
  handle: string;
  quantity: number;
  price: number;
}

interface PriceTier {
  min_qty: number;
  price: number;
}

export default function CartPricingBlock() {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [itemsWithPricing, setItemsWithPricing] = useState<
    (CartItem & { applicableTier?: PriceTier; discount?: number })[]
  >([]);
  const [totalSavings, setTotalSavings] = useState(0);

  useEffect(() => {
    // Initial load
    loadCartData();

    // Listen for cart changes
    setupCartListener();
  }, []);

  useEffect(() => {
    if (cartItems.length > 0) {
      fetchPricingForItems();
    }
  }, [cartItems]);

  const loadCartData = async () => {
    try {
      const response = await fetch("/cart.json");
      const data = await response.json();

      if (data.items) {
        setCartItems(
          data.items.map((item: any) => ({
            id: item.id,
            handle: item.handle,
            quantity: item.quantity,
            price: item.price / 100, // Shopify price is in cents
          }))
        );
      }
    } catch (error) {
      console.error("Error loading cart data:", error);
    }
  };

  const setupCartListener = () => {
    // Listen for cart:change events
    document.addEventListener("cart:change", () => {
      loadCartData();
    });

    // Listen for custom cart update events
    window.addEventListener("cartUpdated", () => {
      loadCartData();
    });

    // Fallback: check cart periodically
    const interval = setInterval(() => {
      loadCartData();
    }, 5000);

    return () => {
      clearInterval(interval);
      document.removeEventListener("cart:change", () => {});
      window.removeEventListener("cartUpdated", () => {});
    };
  };

  const fetchPricingForItems = async () => {
    try {
      const itemsWithTiers = await Promise.all(
        cartItems.map(async (item) => {
          const tier = await fetchApplicableTier(item.handle, item.quantity);
          const discount =
            tier && tier.price < item.price
              ? (item.price - tier.price) * item.quantity
              : 0;

          return {
            ...item,
            applicableTier: tier,
            discount,
          };
        })
      );

      setItemsWithPricing(itemsWithTiers);

      const total = itemsWithTiers.reduce((sum, item) => sum + (item.discount || 0), 0);
      setTotalSavings(total);
    } catch (error) {
      console.error("Error fetching pricing:", error);
      setItemsWithPricing(cartItems.map((item) => ({ ...item, discount: 0 })));
    }
  };

  const fetchApplicableTier = async (
    productHandle: string,
    quantity: number
  ): Promise<PriceTier | null> => {
    try {
      const response = await fetch("/api/tiered-pricing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          handle: productHandle,
          quantity,
        }),
      });

      if (!response.ok) return null;

      const data = await response.json();
      return data.applicableTier || null;
    } catch (error) {
      console.error("Error fetching tier:", error);
      return null;
    }
  };

  if (cartItems.length === 0 || totalSavings === 0) {
    return null;
  }

  return (
    <div className="cart-pricing-block">
      <div className="cart-pricing-header">
        <h3>Volume Discounts Applied</h3>
      </div>

      {itemsWithPricing
        .filter((item) => item.discount && item.discount > 0)
        .map((item) => (
          <div key={item.id} className="cart-pricing-item">
            <div className="cart-pricing-item-name">
              {item.handle.replace(/-/g, " ")}
            </div>
            <div className="cart-pricing-item-details">
              <span className="cart-pricing-quantity">
                Qty: {item.quantity}
              </span>
              <span className="cart-pricing-price">
                <span className="cart-pricing-original">
                  ${(item.price * item.quantity).toFixed(2)}
                </span>
                <span className="cart-pricing-discounted">
                  ${((item.applicableTier?.price || item.price) * item.quantity).toFixed(2)}
                </span>
              </span>
              <span className="cart-pricing-savings">
                Save ${item.discount.toFixed(2)}
              </span>
            </div>
          </div>
        ))}

      <div className="cart-pricing-total">
        <div className="cart-pricing-total-label">Total Savings</div>
        <div className="cart-pricing-total-amount">
          ${totalSavings.toFixed(2)}
        </div>
      </div>
    </div>
  );
}
