import type { PricingRule } from "~/utils/metafields";

interface PriceTierTableProps {
  rule: PricingRule;
  onEdit?: (rule: PricingRule) => void;
  onDelete?: (ruleId: string) => void;
  isLoading?: boolean;
}

export default function PriceTierTable({
  rule,
  onEdit,
  onDelete,
  isLoading = false,
}: PriceTierTableProps) {
  const typeLabels: Record<string, string> = {
    handle: "Product Handle",
    tag: "Product Tag",
    product_type: "Product Type",
    vendor: "Vendor",
  };

  return (
    <div className="card" style={{ marginBottom: "1rem" }}>
      <div style={{ marginBottom: "1rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
          <div>
            <h3 style={{ margin: "0 0 0.5rem 0" }}>{rule.value}</h3>
            <p style={{ margin: 0, color: "#666", fontSize: "0.875rem" }}>
              {typeLabels[rule.type]}
              {rule.combine_variants && " • Combines variants"}
            </p>
          </div>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            {onEdit && (
              <button
                onClick={() => onEdit(rule)}
                disabled={isLoading}
                className="button"
                style={{
                  padding: "0.4rem 0.8rem",
                  fontSize: "0.875rem",
                }}
              >
                Edit
              </button>
            )}
            {onDelete && (
              <button
                onClick={() => {
                  if (confirm("Are you sure you want to delete this rule?")) {
                    onDelete(rule.id);
                  }
                }}
                disabled={isLoading}
                className="button"
                style={{
                  padding: "0.4rem 0.8rem",
                  fontSize: "0.875rem",
                  backgroundColor: "#d82c0d",
                }}
              >
                Delete
              </button>
            )}
          </div>
        </div>
      </div>

      <table style={{ width: "100%" }}>
        <thead>
          <tr>
            <th style={{ padding: "0.5rem" }}>Minimum Quantity</th>
            <th style={{ padding: "0.5rem", textAlign: "right" }}>Price</th>
          </tr>
        </thead>
        <tbody>
          {rule.tiers.map((tier, index) => (
            <tr key={index} style={{ borderBottom: "1px solid #ddd" }}>
              <td style={{ padding: "0.5rem" }}>
                {tier.min_qty} {tier.min_qty === 1 ? "unit" : "units"} or more
              </td>
              <td style={{ padding: "0.5rem", textAlign: "right" }}>
                ${tier.price.toFixed(2)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div style={{ marginTop: "0.75rem", fontSize: "0.75rem", color: "#999" }}>
        Created {new Date(rule.created_at).toLocaleDateString()}
        {rule.created_at !== rule.updated_at &&
          ` • Updated ${new Date(rule.updated_at).toLocaleDateString()}`}
      </div>
    </div>
  );
}
