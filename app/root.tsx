import { json, type LoaderFunction } from "@remix-run/node";
import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLoaderData,
} from "@remix-run/react";
import "@shopify/polaris/build/esm/styles.css";

interface LoaderData {
  apiKey: string;
  host: string;
}

export const loader: LoaderFunction = async () => {
  return json<LoaderData>({
    apiKey: process.env.SHOPIFY_API_KEY || "",
    host: process.env.HOST || "",
  });
};

export default function App() {
  const { apiKey, host } = useLoaderData<LoaderData>();

  return (
    <html>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        <Outlet />
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}
