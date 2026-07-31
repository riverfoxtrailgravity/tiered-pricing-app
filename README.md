# Shopify Tiered Pricing App

A Shopify app for managing volume-based pricing rules per product.

## Features

- 📊 Create pricing rules by product handle, tag, product type, or vendor
- 🎯 Priority-based rule matching (handle > tag > product type > vendor)
- 📤 Import multiple rules via CSV
- 🔀 Optional variant quantity combining
- 💰 Display price tiers on product pages
- 🛒 Show discounted prices on cart page

## Tech Stack

- **Framework**: Remix + Node.js
- **UI**: Shopify Polaris
- **Data Storage**: Shopify Metafields
- **Frontend Extensions**: Theme App Extension

## Project Structure

```
app/
├── routes/              # Remix routes
│   ├── app.tsx         # App shell/layout
│   ├── app.index.tsx   # Dashboard
│   ├── app.rules.tsx   # Rules management
│   ├── app.rules.new.tsx # Create new rule
│   ├── app.import.tsx  # CSV import
│   └── api/            # API endpoints
├── components/         # Reusable React components
│   ├── RuleForm.tsx
│   ├── PriceTierTable.tsx
│   └── CSVUploader.tsx
├── utils/             # Utilities and helpers
│   ├── shopify.server.ts   # GraphQL client
│   ├── metafields.ts       # Metafield utilities
│   ├── pricing.ts          # Pricing logic
│   └── csv-parser.ts       # CSV parsing
└── styles/            # CSS files

extensions/
└── tiered-pricing-ui/  # Theme app extension (in progress)
```

## Setup

### Prerequisites

- Node.js 18+
- npm or yarn
- Shopify store with API access

### Installation

1. Clone or download this project
2. Install dependencies:
   ```bash
   npm install
   ```

3. Copy `.env.example` to `.env` and fill in your Shopify credentials:
   ```bash
   cp .env.example .env
   ```

4. Set up your `.env` file with:
   - `SHOPIFY_API_KEY` - Your app's API key
   - `SHOPIFY_API_SECRET` - Your app's API secret
   - `HOST` - Your app's public URL
   - `SHOPIFY_ACCESS_TOKEN` - Your store's access token

### Development

```bash
npm run dev
```

This starts the Remix dev server at `http://localhost:3000`.

### Build

```bash
npm run build
```

### Type Checking

```bash
npm run type-check
```

## Usage

### Creating Rules Manually

1. Navigate to "Pricing Rules" in the app
2. Click "New Rule"
3. Select rule type (Handle, Tag, Product Type, or Vendor)
4. Enter the value to match
5. Optionally enable "Combine variant quantities"
6. Add one or more price tiers (minimum quantity + price)
7. Save the rule

**Rule Priority**: If a product matches multiple rules, priority is:
1. **Handle** (highest)
2. **Tag**
3. **Product Type**
4. **Vendor** (lowest)

### Importing Rules via CSV

1. Navigate to "Import CSV"
2. Download the template (or create your own)
3. Fill in your product handles, combine settings, and price tiers
4. Upload the CSV file
5. Review the import results

**CSV Format**:
```
handle,combined,qty_1,price_1,qty_2,price_2,qty_3,price_3
product-handle-1,Y,1,10.00,24,9.00,100,7.50
product-handle-2,N,1,15.00,50,13.50
```

## Data Storage

Pricing rules are stored as metafields on products:
- **Namespace**: `tiered_pricing`
- **Key**: `pricing_rules`
- **Type**: `json`

Example metafield value:
```json
{
  "rules": [
    {
      "id": "rule-uuid",
      "type": "handle",
      "value": "product-handle",
      "combine_variants": false,
      "tiers": [
        { "min_qty": 1, "price": 10.00 },
        { "min_qty": 24, "price": 9.00 }
      ],
      "priority": 4,
      "created_at": "2026-07-31T...",
      "updated_at": "2026-07-31T..."
    }
  ]
}
```

## Next Steps (Phase 4 & 5)

### Phase 4: Frontend Extensions
- [ ] Build Theme App Extension for product page display
- [ ] Display price tier table on product pages
- [ ] Update prices based on quantity selection
- [ ] Add cart price display logic

### Phase 5: API & Webhooks
- [ ] Create API endpoints for metafield CRUD
- [ ] Set up product update webhook
- [ ] Connect admin to Shopify Admin API
- [ ] Test end-to-end functionality

## Testing Checklist

- [ ] Create a handle-based rule with multiple tiers
- [ ] Create a tag-based rule
- [ ] Verify duplicate handle rules are rejected
- [ ] Import CSV with multiple rules
- [ ] Verify rule priority (handle > tag > product type > vendor)
- [ ] Test product page displays tiers correctly
- [ ] Test cart shows discounted prices
- [ ] Test variant combining

## Troubleshooting

### Rules not appearing
- Check that rules are saved to metafields
- Verify product handle/tag/type/vendor matches rule exactly
- Check rule priority order

### CSV import failing
- Ensure file is valid CSV format
- Check that first tier starts with quantity 1
- Verify all prices are valid numbers
- Look for duplicate handles

## Support

For issues or questions, refer to:
- [Shopify App Development Docs](https://shopify.dev/docs/apps)
- [Shopify Metafields](https://shopify.dev/docs/api/admin-rest/2024-07/resources/metafield)
- [Remix Documentation](https://remix.run)

## License

MIT
