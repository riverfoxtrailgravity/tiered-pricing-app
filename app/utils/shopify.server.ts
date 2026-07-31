import { GraphQLClient } from "graphql-request";

const client = new GraphQLClient(
  `https://${process.env.SHOPIFY_SHOP_NAME}.myshopify.com/admin/api/2024-07/graphql.json`,
  {
    headers: {
      "X-Shopify-Access-Token": process.env.SHOPIFY_ACCESS_TOKEN || "",
    },
  }
);

export async function shopifyGraphQL(query: string, variables?: Record<string, any>) {
  try {
    const response = await client.request(query, variables);
    return response;
  } catch (error) {
    console.error("GraphQL Error:", error);
    throw error;
  }
}

// Queries
export const GET_PRODUCT = `
  query GetProduct($id: ID!) {
    product(id: $id) {
      id
      title
      handle
      productType
      vendor
      tags
      variants(first: 100) {
        edges {
          node {
            id
            title
            price
          }
        }
      }
    }
  }
`;

export const GET_PRODUCT_METAFIELDS = `
  query GetProductMetafields($id: ID!) {
    product(id: $id) {
      id
      handle
      metafields(first: 10, namespace: "tiered_pricing") {
        edges {
          node {
            id
            key
            value
          }
        }
      }
    }
  }
`;

export const SEARCH_PRODUCTS = `
  query SearchProducts($query: String!) {
    products(first: 10, query: $query) {
      edges {
        node {
          id
          title
          handle
        }
      }
    }
  }
`;

export const GET_PRODUCT_TAGS = `
  query GetProductTags {
    shop {
      productTags(first: 100) {
        edges {
          node
        }
      }
    }
  }
`;

export const GET_PRODUCT_TYPES = `
  query GetProductTypes {
    productTypes(first: 100) {
      edges {
        node
      }
    }
  }
`;

export const GET_VENDORS = `
  query GetVendors {
    products(first: 250) {
      edges {
        node {
          vendor
        }
      }
    }
  }
`;

// Mutations
export const UPDATE_PRODUCT_METAFIELD = `
  mutation UpdateProductMetafield($input: MetafieldsSetInput!) {
    metafieldsSet(input: $input) {
      metafields {
        id
        key
        value
      }
      userErrors {
        field
        message
      }
    }
  }
`;

export const DELETE_PRODUCT_METAFIELD = `
  mutation DeleteProductMetafield($input: MetafieldsDeleteInput!) {
    metafieldsDelete(input: $input) {
      deletedIds
      userErrors {
        field
        message
      }
    }
  }
`;
