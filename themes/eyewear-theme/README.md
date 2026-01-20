# Eyewear E-Commerce Theme for Shopify

A custom Shopify Online Store 2.0 theme built specifically for eyewear e-commerce stores selling frames and lenses (prescription and non-prescription).

## Features

### Product Categorization
- **Frames**: Organized by Brands, Gender, Shapes, Material, Fashion
- **Lenses**: 
  - Prescription (Single Vision, Bifocal, Progressive, Reading)
  - Non-Prescription (Plain, Blue Light, Polarized, Tinted, Photochromic)

### Three Purchase Flows
1. **Frames Only** - Purchase frames without lenses
2. **Lenses Only** - Purchase lenses separately
3. **Complete Glasses** - Purchase frames + lenses together

### Prescription Handling
- Optional prescription input form (SPH, CYL, AXIS, ADD)
- Optional prescription file upload (JPG, PNG, PDF)
- Prescription data stored in Shopify line item properties
- **Critical**: Non-prescription checkout is NEVER blocked
- Clear messaging: "You can add your prescription now or upload it later"

### Technical Stack
- **Shopify Liquid** (Online Store 2.0 compliant)
- **ES6 JavaScript modules** (no jQuery)
- **Progressive enhancement** (JS enhances, doesn't block)
- **Modular architecture** (sections, snippets, templates)

## Theme Structure

```
eyewear-theme/
├── assets/
│   ├── theme.css                    # Main stylesheet with CSS variables
│   ├── product-configurator.js      # Product configuration logic
│   ├── prescription-handler.js      # Prescription form handling
│   ├── validation.js                # Form validation (non-blocking)
│   └── cart-drawer.js               # Cart drawer functionality
├── config/
│   └── settings_schema.json         # Theme settings configuration
├── layout/
│   └── theme.liquid                 # Base theme layout
├── sections/
│   ├── header.liquid                # Site header with navigation
│   ├── footer.liquid                # Footer with legal notes
│   ├── cart-drawer.liquid           # Slide-out cart drawer
│   ├── product-eyewear-configurator.liquid  # Main product configurator
│   ├── lens-selector.liquid         # Lens selection section (standalone)
│   ├── prescription-input.liquid    # Prescription form section (standalone)
│   ├── trust-disclaimer.liquid      # Trust badges and medical disclaimer
│   └── faq.liquid                   # FAQ accordion section
├── snippets/
│   └── meta-tags.liquid             # SEO meta tags snippet
└── templates/
    ├── product.eyewear.liquid       # Custom product template
    └── cart.liquid                  # Cart page template
```

## Setup Instructions

### 1. Upload Theme to Shopify
1. Zip the `eyewear-theme` folder
2. In Shopify Admin: Online Store > Themes > Add theme > Upload zip file
3. Publish the theme

### 2. Configure Theme Settings
1. Go to: Online Store > Themes > Customize
2. Navigate to Theme Settings
3. Set primary color (default: `rgba(62,128,245,1)`)
4. Configure typography (heading and body fonts)
5. Upload logo (optional)

### 3. Assign Product Template
1. In product editor, go to "Theme templates"
2. Select "eyewear" template for eyewear products
3. The custom configurator will load automatically

### 4. Create Navigation Menus
1. Go to: Online Store > Navigation
2. Create "Main menu" for header navigation
3. Create "Footer" menu for footer links

### 5. Shopify Data Modeling (Recommended)

#### Metafields Setup
Create metafields for products to enable advanced filtering:

**Product Metafields:**
- `custom.frame_brand` (single_line_text)
- `custom.frame_gender` (single_line_text)
- `custom.frame_shape` (single_line_text)
- `custom.frame_material` (single_line_text)
- `custom.lens_type` (single_line_text) - comma-separated eligible lens types
- `custom.requires_prescription` (boolean)

#### Product Variant Strategy
To avoid variant explosion:
- Use metafields for frame attributes (not variants)
- Create variants only for critical differences (size, color basics)
- Use line item properties for lens selection and prescription data

## JavaScript Modules

### ProductConfigurator
Handles purchase flow selection and product configuration.
- Toggles between frames-only, lenses-only, and complete flows
- Manages variant selection
- Collects cart properties for Shopify API

**Usage:**
```javascript
const configurator = new ProductConfigurator('.product-configurator');
```

### PrescriptionHandler
Manages prescription input and file uploads.
- Handles prescription form fields
- File upload with drag-and-drop
- Emits events for integration with configurator

**Usage:**
```javascript
const prescriptionHandler = new PrescriptionHandler('.prescription-section');
```

### ValidationModule
Non-blocking form validation.
- **Critical**: Never blocks non-prescription checkout
- Validates prescription fields only when required
- Shows optional warnings, not blocking errors

## Prescription Data Storage

Prescription data is stored in Shopify line item properties using the prefix `_`:

- `_Purchase Flow`: "frames-only" | "lenses-only" | "complete"
- `_Lens Type`: Selected lens type
- `_Prescription SPH`: Sphere values (OD/OS)
- `_Prescription CYL`: Cylinder values (OD/OS)
- `_Prescription Axis`: Axis values (OD/OS)
- `_Prescription ADD`: Addition values (OD/OS)
- `_Prescription File`: Uploaded file name

Properties prefixed with `_` are hidden from customers but visible in Shopify admin.

## Styling

### CSS Variables
The theme uses CSS variables for easy customization:

```css
--color-primary: rgba(62,128,245,1)
--color-secondary: #ffffff
--spacing-xs, --spacing-sm, --spacing-md, --spacing-lg
--font-heading, --font-body
```

### Color Scheme
- **Primary**: `rgba(62,128,245,1)` - Blue for medical/professional aesthetic
- **Secondary**: White for clean, minimal design
- Typography: Modern sans-serif fonts

## Cart & Checkout

### Cart Drawer
- Slide-out cart drawer (right side)
- Real-time cart updates via Shopify Cart API
- Line item editing (quantity, remove)
- Displays prescription properties in cart items

### Cart Page
- Full cart page (`/cart`)
- Line item editing with form submission
- Prescription data visible in cart items

### Checkout Flow
- Standard Shopify checkout
- Prescription data passed via line item properties
- No checkout blocking for non-prescription items

## Browser Support

- Modern browsers (Chrome, Firefox, Safari, Edge)
- Progressive enhancement ensures basic functionality without JavaScript
- ES6 features (required for JavaScript modules)

## Accessibility

- Semantic HTML structure
- ARIA labels where appropriate
- Keyboard navigation support
- Screen reader compatible
- Skip to content link

## Performance

- JavaScript deferred loading
- CSS variables for efficient theming
- Lazy loading for images
- Minimal dependencies (no jQuery, no heavy libraries)

## Important Notes

### Prescription Validation Logic
⚠️ **Critical Rule**: Non-prescription checkout must NEVER be blocked.

The validation module (`validation.js`) ensures:
1. Frames-only purchases: No prescription needed
2. Non-prescription lenses: No prescription needed
3. Prescription lenses: Optional warning (not blocking error)

### File Uploads
Currently, prescription file uploads store metadata in line item properties. For production:
- Consider Shopify Files API for actual file storage
- Or integrate with third-party file storage service
- File metadata stored in `_Prescription File` property

## Customization

### Adding New Lens Types
Edit `sections/product-eyewear-configurator.liquid` and add radio buttons with:
- `data-lens-type`: Display name
- `data-requires-prescription`: "true" or "false"

### Modifying Purchase Flows
Edit `assets/product-configurator.js` and update the `setPurchaseFlow()` method.

### Styling Changes
All styles in `assets/theme.css`. Modify CSS variables for quick theme changes.

## Support

For issues or questions:
1. Check Shopify theme documentation
2. Review JavaScript console for errors
3. Verify theme settings are configured correctly
4. Ensure product template is assigned correctly

## License

This theme is designed for production use. Customize as needed for your store.

---

**Built for Shopify Online Store 2.0** | **Minimal, Premium, Medical-Grade Design**
