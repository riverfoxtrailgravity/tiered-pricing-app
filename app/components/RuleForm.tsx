import { useState, useEffect } from "react";
import type { PricingRule, PriceTier } from "~/utils/metafields";
import { validateRule, validateUniqueHandles } from "~/utils/metafields";

interface RuleFormProps {
  rule?: PricingRule;
  allRules?: PricingRule[];
  onSubmit: (rule: PricingRule) => void;
  onCancel?: () => void;
  isLoading?: boolean;
}

export default function RuleForm({
  rule,
  allRules = [],
  onSubmit,
  onCancel,
  isLoading = false,
}: RuleFormProps) {
  const [formData, setFormData] = useState<Partial<PricingRule>>(
    rule || {
      type: "handle",
      value: "",
      combine_variants: false,
      tiers: [{ min_qty: 1, price: 0 }],
    }
  );
  const [errors, setErrors] = useState<string[]>([]);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFormData({ ...formData, type: e.target.value as any });
  };

  const handleValueChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, value: e.target.value });
  };

  const handleCombineVariantsChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setFormData({ ...formData, combine_variants: e.target.checked });
  };

  const handleTierChange = (
    index: number,
    field: "min_qty" | "price",
    value: string
  ) => {
    const newTiers = [...(formData.tiers || [])];
    newTiers[index] = {
      ...newTiers[index],
      [field]: field === "min_qty" ? Math.floor(parseInt(value) || 0) : parseFloat(value) || 0,
    };
    setFormData({ ...formData, tiers: newTiers });
  };

  const addTier = () => {
    const currentTiers = formData.tiers || [];
    const maxQty = currentTiers.reduce((max, t) => Math.max(max, t.min_qty), 0);
    setFormData({
      ...formData,
      tiers: [...currentTiers, { min_qty: maxQty + 10, price: 0 }],
    });
  };

  const removeTier = (index: number) => {
    const newTiers = (formData.tiers || []).filter((_, i) => i !== index);
    setFormData({ ...formData, tiers: newTiers });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrors([]);

    // Build complete rule object
    const completeRule: PricingRule = {
      id: formData.id || Math.random().toString(36).substr(2, 9),
      type: formData.type as any,
      value: formData.value || "",
      combine_variants: formData.combine_variants || false,
      tiers: formData.tiers || [],
      priority: formData.priority || 0,
      created_at: formData.created_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    // Validate
    const validationErrors = validateRule(completeRule);
    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    // Check for duplicate handles
    const duplicateError = validateUniqueHandles(allRules, completeRule);
    if (duplicateError) {
      setErrors([duplicateError]);
      return;
    }

    onSubmit(completeRule);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: "800px" }}>
      {errors.length > 0 && (
        <div className="error">
          <strong>Errors:</strong>
          <ul style={{ margin: "0.5rem 0 0 1.5rem" }}>
            {errors.map((error, idx) => (
              <li key={idx}>{error}</li>
            ))}
          </ul>
        </div>
      )}

      {showSuccess && (
        <div className="success">
          Rule saved successfully!
        </div>
      )}

      <div className="form-group">
        <label className="form-label">Rule Type</label>
        <select
          className="form-select"
          value={formData.type || "handle"}
          onChange={handleTypeChange}
          disabled={isLoading}
        >
          <option value="handle">Product Handle</option>
          <option value="tag">Product Tag</option>
          <option value="product_type">Product Type</option>
          <option value="vendor">Vendor</option>
        </select>
      </div>

      <div className="form-group">
        <label className="form-label">Value</label>
        <input
          type="text"
          className="form-input"
          value={formData.value || ""}
          onChange={handleValueChange}
          placeholder={
            formData.type === "handle"
              ? "e.g., my-product-handle"
              : formData.type === "tag"
              ? "e.g., bulk-discount"
              : formData.type === "product_type"
              ? "e.g., T-Shirt"
              : "e.g., My Vendor"
          }
          disabled={isLoading}
          required
        />
      </div>

      <div className="form-group">
        <label style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <input
            type="checkbox"
            checked={formData.combine_variants || false}
            onChange={handleCombineVariantsChange}
            disabled={isLoading}
          />
          <span className="form-label" style={{ margin: 0 }}>
            Combine variant quantities
          </span>
        </label>
        <p style={{ margin: "0.5rem 0 0 1.5rem", color: "#666", fontSize: "0.875rem" }}>
          If enabled, quantities of multiple variants from the same product are added together
          when determining tier eligibility.
        </p>
      </div>

      <div className="form-group">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
          <label className="form-label">Price Tiers</label>
          <button
            type="button"
            onClick={addTier}
            disabled={isLoading}
            className="button"
            style={{ padding: "0.4rem 0.8rem", fontSize: "0.875rem" }}
          >
            + Add Tier
          </button>
        </div>

        <div
          style={{
            border: "1px solid #ddd",
            borderRadius: "4px",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr auto",
              gap: "0.5rem",
              padding: "1rem",
              backgroundColor: "#f5f5f5",
              fontWeight: "600",
              fontSize: "0.875rem",
            }}
          >
            <div>Min Quantity</div>
            <div>Price</div>
            <div></div>
          </div>

          {(formData.tiers || []).map((tier, index) => (
            <div
              key={index}
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr auto",
                gap: "0.5rem",
                padding: "0.75rem 1rem",
                borderTop: "1px solid #ddd",
                alignItems: "center",
              }}
            >
              <input
                type="number"
                min="1"
                value={tier.min_qty}
                onChange={(e) => handleTierChange(index, "min_qty", e.target.value)}
                disabled={isLoading || index === 0}
                style={{
                  padding: "0.5rem",
                  border: "1px solid #ddd",
                  borderRadius: "4px",
                }}
              />
              <input
                type="number"
                min="0"
                step="0.01"
                value={tier.price}
                onChange={(e) => handleTierChange(index, "price", e.target.value)}
                disabled={isLoading}
                style={{
                  padding: "0.5rem",
                  border: "1px solid #ddd",
                  borderRadius: "4px",
                }}
              />
              <button
                type="button"
                onClick={() => removeTier(index)}
                disabled={isLoading || (formData.tiers || []).length === 1}
                style={{
                  background: "none",
                  border: "none",
                  color: "#d82c0d",
                  cursor: (formData.tiers || []).length === 1 ? "not-allowed" : "pointer",
                  opacity: (formData.tiers || []).length === 1 ? 0.5 : 1,
                  fontSize: "1.2rem",
                  padding: "0.25rem",
                }}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: "flex", gap: "1rem", justifyContent: "flex-end" }}>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="button-secondary"
            style={{
              padding: "0.5rem 1rem",
              cursor: isLoading ? "not-allowed" : "pointer",
            }}
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={isLoading}
          className="button"
          style={{
            padding: "0.5rem 1rem",
            cursor: isLoading ? "not-allowed" : "pointer",
            opacity: isLoading ? 0.6 : 1,
          }}
        >
          {isLoading ? "Saving..." : rule ? "Update Rule" : "Create Rule"}
        </button>
      </div>
    </form>
  );
}
