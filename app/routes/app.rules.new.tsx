import { json, type LoaderFunction, type ActionFunction, redirect } from "@remix-run/node";
import { useLoaderData, useActionData, useNavigation, useNavigate } from "@remix-run/react";
import { Card, Layout } from "@shopify/polaris";
import RuleForm from "~/components/RuleForm";
import type { PricingRule } from "~/utils/metafields";
import { validateRule, validateUniqueHandles } from "~/utils/metafields";

// Mock data store - in production, this would be Shopify metafields
const rulesStore = new Map<string, PricingRule>();

export const loader: LoaderFunction = async () => {
  const rules = Array.from(rulesStore.values());
  return json({ rules });
};

export const action: ActionFunction = async ({ request }) => {
  if (request.method !== "POST") {
    return json({ error: "Invalid method" }, { status: 400 });
  }

  const formData = await request.formData();
  const ruleJson = formData.get("rule");

  if (!ruleJson || typeof ruleJson !== "string") {
    return json({ error: "No rule data provided" }, { status: 400 });
  }

  try {
    const rule: PricingRule = JSON.parse(ruleJson);

    // Validate
    const errors = validateRule(rule);
    if (errors.length > 0) {
      return json({ errors, data: rule }, { status: 400 });
    }

    // Check for duplicate handles
    const allRules = Array.from(rulesStore.values());
    const duplicateError = validateUniqueHandles(allRules, rule);
    if (duplicateError) {
      return json({ errors: [duplicateError], data: rule }, { status: 400 });
    }

    // Save rule
    rulesStore.set(rule.id, rule);

    return redirect("/app/rules");
  } catch (error) {
    return json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 400 }
    );
  }
};

export default function NewRulePage() {
  const { rules } = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();
  const navigation = useNavigation();
  const navigate = useNavigate();

  const isLoading = navigation.state === "submitting";

  const handleSubmit = async (rule: PricingRule) => {
    const formData = new FormData();
    formData.append("rule", JSON.stringify(rule));

    // Submit via form
    const form = document.createElement("form");
    form.method = "POST";
    form.innerHTML = `<input type="hidden" name="rule" value='${JSON.stringify(rule).replace(/'/g, "&apos;")}' />`;
    document.body.appendChild(form);
    form.submit();
  };

  return (
    <Layout>
      <Layout.Section>
        <Card>
          <div style={{ padding: "1.5rem" }}>
            <h1 style={{ margin: "0 0 1rem 0" }}>Create New Rule</h1>
            <p style={{ color: "#666", marginBottom: "2rem" }}>
              Define a new pricing rule for your products.
            </p>

            {actionData?.errors && (
              <div className="error">
                <strong>Could not create rule:</strong>
                <ul style={{ margin: "0.5rem 0 0 1.5rem" }}>
                  {actionData.errors.map((error: string, idx: number) => (
                    <li key={idx}>{error}</li>
                  ))}
                </ul>
              </div>
            )}

            {actionData?.error && (
              <div className="error">{actionData.error}</div>
            )}

            <RuleForm
              allRules={rules}
              onSubmit={handleSubmit}
              onCancel={() => navigate("/app/rules")}
              isLoading={isLoading}
            />
          </div>
        </Card>
      </Layout.Section>
    </Layout>
  );
}
