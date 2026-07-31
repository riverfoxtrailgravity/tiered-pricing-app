import { shopifyApp } from "@shopify/remix/adapters/node";
import { AppDistribution } from "@shopify/remix/adapters/node";
import { createRequestHandler } from "@remix-run/node";

const shopify = shopifyApp({
  apiKey: process.env.SHOPIFY_API_KEY,
  apiSecret: process.env.SHOPIFY_API_SECRET,
  apiVersion: "2024-07",
  scopes: process.env.SCOPES?.split(","),
  host: process.env.HOST,
  distribution: AppDistribution.AppStore,
  isEmbeddedApp: false,
});

export const withShopify = shopify.withMiddleware();

/** @type {import('@remix-run/dev').AppConfig} */
export default {
  ignoredRouteFiles: ["**/*.css", "**/*.test.{js,jsx,ts,tsx}"],
  serverModuleFormat: "esm",
  future: {
    v3_fetcherPersist: true,
    v3_relativeSplatPath: true,
    v3_throwAbortReason: true,
  },
};
