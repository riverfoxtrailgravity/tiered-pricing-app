import { json, type LoaderFunction } from "@remix-run/node";
import { Outlet, useLoaderData } from "@remix-run/react";
import { Page, Layout, Card, Navigation } from "@shopify/polaris";
import {
  HomeIcon,
  SettingsIcon,
  UploadIcon,
} from "@shopify/polaris-icons";
import { useState } from "react";
import styles from "~/styles/app.css";

export const links = () => [{ rel: "stylesheet", href: styles }];

export const loader: LoaderFunction = async () => {
  return json({ success: true });
};

export default function AppLayout() {
  const [navigationActive, setNavigationActive] = useState(false);

  const navigationMarkup = (
    <Navigation location="/">
      <Navigation.Section
        items={[
          {
            url: "/app",
            label: "Dashboard",
            icon: HomeIcon,
          },
          {
            url: "/app/rules",
            label: "Pricing Rules",
            icon: SettingsIcon,
          },
          {
            url: "/app/import",
            label: "Import CSV",
            icon: UploadIcon,
          },
        ]}
      />
    </Navigation>
  );

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <div style={{ width: "250px", borderRight: "1px solid #ddd" }}>
        {navigationMarkup}
      </div>
      <div style={{ flex: 1 }}>
        <Page title="Tiered Pricing App">
          <Layout>
            <Layout.Section>
              <Outlet />
            </Layout.Section>
          </Layout>
        </Page>
      </div>
    </div>
  );
}
