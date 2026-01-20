# Quick Start Guide

## Installation

1. **Zip the theme folder**:
   ```bash
   cd themes
   zip -r eyewear-theme.zip eyewear-theme
   ```

2. **Upload to Shopify**:
   - Go to Shopify Admin > Online Store > Themes
   - Click "Add theme" > "Upload zip file"
   - Select `eyewear-theme.zip`
   - Click "Publish"

## Initial Configuration

### 1. Theme Settings
- Online Store > Themes > Customize > Theme Settings
- Set Primary Color: `rgba(62,128,245,1)`
- Configure fonts (optional)

### 2. Navigation Menus
- Online Store > Navigation
- Create "Main menu" (for header)
- Create "Footer" menu (for footer links)

### 3. Product Template Assignment
For each eyewear product:
- Edit product > "Theme templates" section
- Select "eyewear" template

## Product Setup

### Frames Product
- Product type: "Frame"
- Use variants for size/color basics
- Add metafields: `frame_brand`, `frame_shape`, `frame_material`

### Lenses Product (Optional)
- Product type: "Lens" 
- Create variants for different lens types
- Or use line item properties (recommended)

## Testing Purchase Flows

1. **Frames Only**:
   - Select "Frames Only" flow
   - Should skip lens/prescription sections
   - Can add to cart immediately

2. **Lenses Only**:
   - Select "Lenses Only" flow
   - Lens selector appears
   - Prescription section appears
   - Non-prescription lenses: can checkout without prescription

3. **Complete Glasses**:
   - Select "Complete Glasses" flow
   - Both frame and lens selection available
   - Prescription optional for non-prescription lenses

## Prescription Testing

1. **Non-Prescription Checkout**:
   - Select "Blue Light" or "Plain" lens
   - Should NOT require prescription
   - Checkout should not be blocked

2. **Prescription Lenses**:
   - Select "Single Vision" or "Progressive" lens
   - Prescription section becomes visible
   - Can still checkout without prescription (warning only, not blocked)

## Cart & Checkout

- Cart drawer opens from header cart icon
- Cart page at `/cart` shows full cart with prescription data
- Checkout uses standard Shopify checkout
- Prescription data visible in order details (line item properties)

## Troubleshooting

**JavaScript not working?**
- Check browser console for errors
- Ensure scripts are loading (Network tab)
- Verify theme.liquid has script tags

**Prescription form not showing?**
- Check purchase flow is not "frames-only"
- Verify lens type is selected
- Check JavaScript console for errors

**Cart drawer not opening?**
- Verify `cart-drawer.js` is loaded
- Check `data-cart-drawer-toggle` attribute on button
- Ensure cart drawer section is included in theme.liquid

**Styling issues?**
- Clear browser cache
- Check CSS variables are defined in theme.css
- Verify theme settings are saved

## Next Steps

1. Customize colors in Theme Settings
2. Add your logo to header
3. Set up product metafields for filtering
4. Test all purchase flows thoroughly
5. Review prescription data in order details

For detailed documentation, see `README.md`.
