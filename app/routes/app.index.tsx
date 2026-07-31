import { json, type LoaderFunction } from "@remix-run/node";
import { useLoaderData, Link } from "@remix-run/react";
import { Card, Button, Layout } from "@shopify/polaris";

export const loader: LoaderFunction = async () => {
  return json({
    totalRules: 0,
    affectedProducts: 0,
    lastUpdate: null,
  });
};

export default function Dashboard() {
  const { totalRules, affectedProducts, lastUpdate } = useLoaderData<typeof loader>();

  return (
    <Layout>
      <Layout.Section>
        <Card>
          <div style={{ padding: "1rem" }}>
            <h1>Tiered Pricing Dashboard</h1>
            <p style={{ color: "#666", marginBottom: "2rem" }}>
              Manage volume-based pricing rules for your products.
            </p>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: "1rem",
                marginBottom: "2rem",
              }}
            >
              <StatCard label="Active Rules" value={totalRules} />
              <StatCard label="Affected Products" value={affectedProducts} />
              <StatCard
                label="Last Update"
                value={lastUpdate ? new Date(lastUpdate).toLocaleDateString() : "Never"}
              />
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(2, 1fr)",
                gap: "1rem",
              }}
            >
              <Link to="/app/rules" style={{ textDecoration: "none" }}>
                <Card>
                  <div style={{ padding: "1.5rem", textAlign: "center" }}>
                    <h3 style={{ margin: "0 0 0.5rem 0" }}>Manage Rules</h3>
                    <p style={{ margin: 0, color: "#666", fontSize: "0.875rem" }}>
                      Create, edit, and delete pricing rules
                    </p>
                  </div>
                </Card>
              </Link>

              <Link to="/app/import" style={{ textDecoration: "none" }}>
                <Card>
                  <div style={{ padding: "1.5rem", textAlign: "center" }}>
                    <h3 style={{ margin: "0 0 0.5rem 0" }}>Import CSV</h3>
                    <p style={{ margin: 0, color: "#666", fontSize: "0.875rem" }}>
                      Bulk import pricing rules from CSV
                    </p>
                  </div>
                </Card>
              </Link>
            </div>
          </div>
        </Card>
      </Layout.Section>
    </Layout>
  );
}

function StatCard({ label, value }: { label: string; value: any }) {
  return (
    <Card>
      <div style={{ padding: "1rem", textAlign: "center" }}>
        <div style={{ fontSize: "0.875rem", color: "#666", marginBottom: "0.5rem" }}>
          {label}
        </div>
        <div style={{ fontSize: "2rem", fontWeight: "600", color: "#008060" }}>
          {value}
        </div>
      </div>
    </Card>
  );
}
