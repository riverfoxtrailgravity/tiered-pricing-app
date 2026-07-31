# Theme App Extension Setup

This guide explains how to set up and deploy the tiered pricing theme app extension to your Shopify store.

## Overview

The theme app extension includes two main components:

1. **Pricing Tiers Block** - Displays on product pages, showing volume pricing tiers
2. **Cart Pricing Block** - Displays on cart page, showing volume discounts applied

## Prerequisites

- Shopify store with access to theme editing
- This app installed on your Shopify store
- Theme supporting app blocks (most modern Shopify themes do)

## Deployment

### Step 1: Deploy the Extension

```bash
cd TieredPricing
npm run build
shopify app deploy
```

The extension will be deployed to your app and available in your theme's app block library.

### Step 2: Add Price Tiers Block to Product Page

1. In your Shopify admin, go to **Online Store** > **Themes**
2. Click **Customize** on your active theme
3. Navigate to a product page
4. Click **Add block** or **Add section**
5. Under **Apps**, find **Tiered Pricing App**
6. Select **Pricing Tiers** block
7. Click **Add** to insert it on the product page
8. Customize position as needed (typically below product price, above add-to-cart)
9. Click **Save**

### Step 3: Add Cart Pricing Block to Cart Page

1. In theme customizer, navigate to the cart page section
2. Click **Add block**
3. Under **Apps**, select **Tiered Pricing App**
4. Select **Cart Pricing** block
5. Click **Add**
6. Position it prominently (typically above order summary)
7. Click **Save**

## How It Works

### Pricing Tiers Block (Product Page)

The block:
- ✅ Detects the current product from page context
- ✅ Fetches applicable pricing rules via API
- ✅ Displays a table of volume pricing tiers
- ✅ Monitors quantity selector for real-time updates
- ✅ Highlights current tier based on selected quantity
- ✅ Shows savings percentage for each tier
- ✅ Responsive on mobile devices

**Data Requirements**:
The block reads product data from theme attributes. Make sure your theme includes:
- `data-product-handle` attribute on product element
- `data-product-type` attribute (optional)
- `data-product-vendor` attribute (optional)
- `data-product-tags` attribute (optional)

**Example HTML Structure**:
```html
<div 
  data-product-handle="my-product-handle"
  data-product-type="T-Shirt"
  data-product-vendor="My Brand"
  data-product-tags="bulk-discount,sale"
>
  <!-- Product content -->
</div>
```

### Cart Pricing Block (Cart Page)

The block:
- ✅ Detects cart items and quantities
- ✅ Fetches applicable tiers for each item
- ✅ Calculates and displays volume discounts
- ✅ Shows total savings across cart
- ✅ Updates in real-time on quantity changes
- ✅ Responsive design

## Troubleshooting

### Block Not Showing Pricing

**Issue**: Block appears but shows no pricing data

**Solutions**:
1. Verify pricing rules exist in admin (check `/app/rules`)
2. Check browser console for errors (F12 > Console)
3. Ensure product handle matches rule exactly (case-sensitive)
4. Verify API endpoint `/api/tiered-pricing` is accessible

### Quantity Updates Not Working

**Issue**: Price doesn't update when quantity selector changes

**Solutions**:
1. Check that theme quantity input has `name="quantity"` attribute
2. Verify quantity input is on same page as pricing block
3. Check browser console for JavaScript errors
4. Some themes use custom quantity controls - may need adjustment

### Block Not Appearing

**Issue**: Block doesn't show up in theme customizer

**Solutions**:
1. Redeploy the extension: `shopify app deploy`
2. Hard refresh theme customizer (Ctrl+Shift+R)
3. Verify app is installed on store
4. Check theme supports app blocks (most modern themes do)

## Customization

### Styling

The extension includes responsive CSS with dark mode support. To customize:

1. Edit `extensions/tiered-pricing-ui/styles/pricing-tiers.css`
2. Modify colors, spacing, fonts as needed
3. Redeploy with `shopify app deploy`

Key CSS classes:
- `.tiered-pricing-block` - Main container
- `.tiered-pricing-table` - Price tier table
- `.tiered-pricing-row.active` - Currently applicable tier
- `.tiered-pricing-message` - Savings message
- `.cart-pricing-block` - Cart display container

### Component Props

**PricingTiersBlock**:
No props - component auto-detects product from page

**CartPricingBlock**:
No props - component fetches cart data automatically

## API Endpoints

### GET /api/tiered-pricing

**Request**:
```json
{
  "handle": "product-handle",
  "productType": "T-Shirt",
  "vendor": "My Brand",
  "tags": ["bulk", "sale"],
  "quantity": 24
}
```

**Response**:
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
      ]
    }
  ],
  "applicableTier": {
    "min_qty": 24,
    "price": 9.00
  }
}
```

## Performance Notes

- Extension uses lazy loading for pricing data
- CSS is scoped to prevent theme conflicts
- JavaScript is minified for fast loading
- Responsive design uses CSS Grid/Flexbox (no heavy libraries)

## Support

For issues or feature requests:
1. Check browser console for error messages
2. Review troubleshooting section above
3. Check that pricing rules are properly configured in admin
4. Verify API endpoint is responding correctly

## Next Steps

1. Deploy the extension
2. Add blocks to product and cart pages
3. Test with different quantities and products
4. Gather customer feedback
5. Monitor analytics for impact on sales
