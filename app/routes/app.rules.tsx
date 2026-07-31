import { json, type LoaderFunction, type ActionFunction } from "@remix-run/node";
import { useLoaderData, useFetcher, Link } from "@remix-run/react";
import { Card, Layout, Button } from "@shopify/polaris";
import PriceTierTable from "~/components/PriceTierTable";
import type { PricingRule } from "~/utils/metafields";
import { parseMetafieldValue } from "~/utils/metafields";
import { useState } from "react";

// Mock data store - in production, this would be Shopify metafields
const rulesStore = new Map<string, PricingRule>();

export const loader: LoaderFunction = async () => {
  // Get all rules from store
  const rules = Array.from(rulesStore.values());

  return json({ rules });
};

export const action: ActionFunction = async ({ request }) => {
  if (request.method === "DELETE") {
    const formData = await request.formData();
    const ruleId = formData.get("ruleId");

    rulesStore.delete(String(ruleId));

    return json({ success: true });
  }

  return json({ error: "Invalid action" }, { status: 400 });
};

export default function RulesPage() {
  const { rules } = useLoaderData<typeof loader>();
  const fetcher = useFetcher();
  const [typeFilter, setTypeFilter] = useState<string>("all");

  const filteredRules =
    typeFilter === "all"
      ? rules
      : rules.filter((r: PricingRule) => r.type === typeFilter);

  const handleDeleteRule = (ruleId: string) => {
    fetcher.submit(
      { ruleId },
      { method: "delete", action: "/app/rules" }
    );
  };

  return (
    <Layout>
      <Layout.Section>
        <Card>
          <div style={{ padding: "1.5rem" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "1.5rem",
              }}
            >
              <div>
                <h1 style={{ margin: "0 0 0.5rem 0" }}>Pricing Rules</h1>
                <p style={{ margin: 0, color: "#666" }}>
                  Manage volume-based pricing rules for products
                </p>
              </div>
              <Link to="/app/rules/new">
                <button className="button" style={{ padding: "0.5rem 1rem" }}>
                  + New Rule
                </button>
              </Link>
            </div>

            <div className="form-group">
              <label className="form-label">Filter by Type</label>
              <select
                className="form-select"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
              >
                <option value="all">All Rules</option>
                <option value="handle">Product Handle</option>
                <option value="tag">Product Tag</option>
                <option value="product_type">Product Type</option>
                <option value="vendor">Vendor</option>
              </select>
            </div>
          </div>
        </Card>
      </Layout.Section>

      <Layout.Section>
        {filteredRules.length === 0 ? (
          <Card>
            <div style={{ padding: "2rem", textAlign: "center" }}>
              <p style={{ color: "#666", marginBottom: "1rem" }}>
                {typeFilter === "all"
                  ? "No pricing rules yet."
                  : `No ${typeFilter.replace("_", " ")} rules found.`}
              </p>
              <Link to="/app/rules/new">
                <button className="button">Create Your First Rule</button>
              </Link>
            </div>
          </Card>
        ) : (
          <div>
            <div style={{ marginBottom: "0.5rem", color: "#666", fontSize: "0.875rem" }}>
              Showing {filteredRules.length} rule{filteredRules.length !== 1 ? "s" : ""}
            </div>
            {filteredRules.map((rule: PricingRule) => (
              <PriceTierTable
                key={rule.id}
                rule={rule}
                onDelete={handleDeleteRule}
                isLoading={fetcher.state === "submitting"}
              />
            ))}
          </div>
        )}
      </Layout.Section>
    </Layout>
  );
}
