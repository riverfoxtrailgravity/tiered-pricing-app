# Storefront API Documentation

This document describes the API endpoints available to the storefront (theme extensions and frontend JavaScript).

## Overview

The storefront API allows the theme app extensions to fetch tiered pricing data for products in your store.

## Base URL

All endpoints are relative to your app's base URL:
```
https://your-app-url.com/api
```

## Endpoints

### POST /tiered-pricing

Fetch pricing rules and applicable tiers for a product.

**Request Body**:
```json
{
  "handle": "string (required)",
  "productType": "string (optional)",
  "vendor": "string (optional)",
  "tags": "array<string> (optional)",
  "quantity": "number (optional)"
}
```

**Response**:
```json
{
  "rules": [
    {
      "id": "string",
      "type": "handle|tag|product_type|vendor",
      "value": "string",
      "combine_variants": "boolean",
      "tiers": [
        {
          "min_qty": "number",
          "price": "number"
        }
      ]
    }
  ],
  "applicableTier": {
    "min_qty": "number",
    "price": "number"
  }
}
```

**Status Codes**:
- `200` - Success
- `400` - Missing required parameters
- `405` - Method not allowed
- `500` - Server error

**Example Usage (JavaScript)**:

```javascript
// Fetch pricing rules for a product
const response = await fetch('/api/tiered-pricing', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    handle: 'my-product-handle',
    productType: 'T-Shirt',
    vendor: 'My Brand',
    tags: ['bulk', 'sale'],
    quantity: 24
  })
});

const data = await response.json();

if (data.applicableTier) {
  console.log(`Customer qualifies for tier: ${data.applicableTier.price}`);
}
```

**Example Usage (React/TypeScript)**:

```typescript
import { useEffect, useState } from 'react';

interface PriceTier {
  min_qty: number;
  price: number;
}

export function usePricingRules(handle: string) {
  const [tiers, setTiers] = useState<PriceTier[] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/tiered-pricing', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ handle }),
    })
      .then(r => r.json())
      .then(data => {
        setTiers(data.rules?.[0]?.tiers || null);
        setLoading(false);
      })
      .catch(error => {
        console.error('Failed to fetch pricing:', error);
        setLoading(false);
      });
  }, [handle]);

  return { tiers, loading };
}
```

## Response Details

### rules Array

The `rules` array contains applicable pricing rules for the product. Multiple rules can be applicable if they match the product, but they're returned in priority order (handle first, then tag, product type, vendor).

**Rule Priority**:
1. **handle** (highest) - Exact product handle match
2. **tag** - Product has matching tag
3. **product_type** - Product type matches
4. **vendor** (lowest) - Vendor matches

Only the highest priority matching rule should be used.

### applicableTier

If a quantity is provided in the request, `applicableTier` contains the tier that applies to that quantity.

If no quantity is provided, `applicableTier` is null.

**Tier Selection Logic**:
- Find all tiers where `min_qty <= quantity`
- Return the tier with the highest `min_qty`

Example:
```
Quantity: 24
Tiers:
- min_qty: 1, price: $10
- min_qty: 24, price: $9
- min_qty: 100, price: $7.50

Result: Tier with min_qty 24 and price $9
```

## Error Handling

### Missing Required Parameters

```json
{
  "error": "Product handle required"
}
```

### Server Error

```json
{
  "error": "Unknown error occurred"
}
```

## Rate Limiting

No rate limiting is currently implemented. For production use, consider adding rate limiting to prevent abuse.

## CORS

The API is accessible from your store's storefront domain. CORS headers are configured to allow requests from:
- Your store domain (e.g., mystore.myshopify.com)
- Custom domains pointing to your store

## Authentication

No authentication is required for the storefront API. Pricing information is public data.

## Caching

Responses should be cached on the client side when possible:

```javascript
const cache = new Map();

async function getPricingWithCache(handle) {
  if (cache.has(handle)) {
    return cache.get(handle);
  }

  const response = await fetch('/api/tiered-pricing', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ handle })
  });

  const data = await response.json();
  cache.set(handle, data);
  
  // Clear cache after 1 hour
  setTimeout(() => cache.delete(handle), 3600000);
  
  return data;
}
```

## Best Practices

1. **Cache Results** - Cache pricing data for 1 hour to reduce server load
2. **Handle Errors** - Always handle fetch errors gracefully
3. **Debounce Requests** - When listening to quantity changes, debounce API calls
4. **Check Response** - Always verify `rules` array is not empty before using

Example with debouncing:

```javascript
function debounce(func, delay) {
  let timeout;
  return function(...args) {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), delay);
  };
}

const debouncedFetch = debounce(async (quantity) => {
  const response = await fetch('/api/tiered-pricing', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ handle, quantity })
  });
  // Handle response...
}, 300);

// In event listener
quantityInput.addEventListener('change', (e) => {
  debouncedFetch(parseInt(e.target.value));
});
```

## Troubleshooting

### CORS Errors

If you see CORS errors in the browser console, verify:
1. The request is being made to the correct domain
2. The storefront domain is configured in the app
3. CORS headers are being sent by the app

### Timeout Errors

If requests timeout:
1. Check server logs for errors
2. Verify database connectivity
3. Consider increasing timeout (default 10s)
4. Check if pricing rules exist for the product

### Empty Results

If `rules` array is empty:
1. Verify pricing rules exist for the product
2. Check rule values match product exactly (case-sensitive)
3. Verify rule types and values are correct
4. Check product tags, type, and vendor if using those rules

## Changelog

### v1.0.0 (Initial Release)
- POST /tiered-pricing endpoint
- Support for handle, tag, product_type, vendor rules
- Tier calculation based on quantity
