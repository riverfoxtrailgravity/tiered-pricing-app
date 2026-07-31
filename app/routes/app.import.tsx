import { json, type ActionFunction } from "@remix-run/node";
import { useFetcher, useActionData } from "@remix-run/react";
import { Card, Layout } from "@shopify/polaris";
import CSVUploader from "~/components/CSVUploader";
import { parseCSV } from "~/utils/csv-parser";
import type { ParsedCSVData } from "~/utils/csv-parser";
import type { PricingRule } from "~/utils/metafields";
import { validateUniqueHandles } from "~/utils/metafields";
import { useState } from "react";

// Mock data store - in production, this would be Shopify metafields
const rulesStore = new Map<string, PricingRule>();

export const action: ActionFunction = async ({ request }) => {
  if (request.method !== "POST") {
    return json({ error: "Invalid method" }, { status: 400 });
  }

  const formData = await request.formData();
  const csvContent = formData.get("csvContent");

  if (!csvContent || typeof csvContent !== "string") {
    return json({ error: "No CSV content provided" }, { status: 400 });
  }

  try {
    // Parse CSV
    const { rules, errors }: ParsedCSVData = parseCSV(csvContent);

    if (errors.length > 0 && rules.length === 0) {
      return json({ success: false, errors, importedCount: 0 }, { status: 400 });
    }

    // Check for duplicate handles across rules being imported and existing rules
    const existingRules = Array.from(rulesStore.values());
    const duplicateErrors: typeof errors = [];

    const validRules: PricingRule[] = [];
    rules.forEach((rule) => {
      const duplicateError = validateUniqueHandles(existingRules.concat(validRules), rule);
      if (duplicateError) {
        duplicateErrors.push({
          row: rules.indexOf(rule) + 2, // +2 for header and 0-indexing
          error: duplicateError,
        });
      } else {
        validRules.push(rule);
      }
    });

    // Save valid rules
    validRules.forEach((rule) => {
      rulesStore.set(rule.id, rule);
    });

    return json({
      success: validRules.length > 0,
      importedCount: validRules.length,
      errors: errors.concat(duplicateErrors),
      totalProcessed: rules.length,
    });
  } catch (error) {
    return json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 400 }
    );
  }
};

export default function ImportPage() {
  const fetcher = useFetcher<typeof action>();
  const actionData = useActionData<typeof action>();
  const [uploadedFileName, setUploadedFileName] = useState<string>("");

  const handleFileUpload = async (file: File) => {
    setUploadedFileName(file.name);
    const text = await file.text();

    const formData = new FormData();
    formData.append("csvContent", text);

    fetcher.submit(formData, { method: "POST" });
  };

  const isLoading = fetcher.state === "submitting";
  const isSuccess = actionData?.success;
  const hasErrors = actionData?.errors && actionData.errors.length > 0;

  return (
    <Layout>
      <Layout.Section>
        <Card>
          <div style={{ padding: "1.5rem" }}>
            <h1 style={{ margin: "0 0 0.5rem 0" }}>Import Pricing Rules</h1>
            <p style={{ margin: "0 0 2rem 0", color: "#666" }}>
              Import multiple pricing rules at once using a CSV file
            </p>

            {!isSuccess ? (
              <CSVUploader onUpload={handleFileUpload} isLoading={isLoading} />
            ) : null}
          </div>
        </Card>
      </Layout.Section>

      {actionData && (
        <Layout.Section>
          {isSuccess && (
            <Card>
              <div style={{ padding: "1.5rem" }}>
                <div className="success">
                  <strong>Import Successful! 🎉</strong>
                  <p style={{ margin: "0.5rem 0 0 0" }}>
                    Imported {actionData.importedCount} rule
                    {actionData.importedCount !== 1 ? "s" : ""} from {uploadedFileName}
                  </p>
                </div>

                {hasErrors && (
                  <div className="warning" style={{ marginTop: "1rem" }}>
                    <strong>Warnings:</strong>
                    <ul style={{ margin: "0.5rem 0 0 1.5rem", fontSize: "0.875rem" }}>
                      {actionData.errors.map((error: any, idx: number) => (
                        <li key={idx}>
                          Row {error.row}: {error.error}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => window.location.href = "/app/import"}
                  className="button"
                  style={{ marginTop: "1rem" }}
                >
                  Import Another File
                </button>
              </div>
            </Card>
          )}

          {!isSuccess && (actionData?.error || hasErrors) && (
            <Card>
              <div style={{ padding: "1.5rem" }}>
                {actionData?.error && (
                  <div className="error">
                    <strong>Error:</strong> {actionData.error}
                  </div>
                )}

                {hasErrors && (
                  <div className="error">
                    <strong>Import failed with {actionData.errors.length} error
                      {actionData.errors.length !== 1 ? "s" : ""}:</strong>
                    <ul style={{ margin: "0.5rem 0 0 1.5rem", fontSize: "0.875rem" }}>
                      {actionData.errors.map((error: any, idx: number) => (
                        <li key={idx}>
                          Row {error.row}: {error.error}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="button-secondary"
                  style={{ marginTop: "1rem" }}
                >
                  Try Again
                </button>
              </div>
            </Card>
          )}
        </Layout.Section>
      )}
    </Layout>
  );
}
