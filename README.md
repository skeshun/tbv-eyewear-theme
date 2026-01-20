# TBV Eyewear E-Commerce Theme

A custom Shopify Online Store 2.0 theme built specifically for eyewear e-commerce stores selling frames and lenses (prescription and non-prescription).

## 📁 Project Structure

```
tbv/
└── themes/
    └── eyewear-theme/      # Main Shopify theme
        ├── assets/         # CSS, JavaScript, and images
        ├── config/         # Theme configuration
        ├── layout/         # Theme layouts
        ├── locales/        # Translation files
        ├── sections/       # Reusable theme sections
        ├── snippets/       # Reusable code snippets
        └── templates/      # Page templates
```

## 🚀 Getting Started

### Prerequisites

- Node.js 14+ installed
- Shopify CLI installed (`npm install -g @shopify/cli @shopify/theme`)
- Access to a Shopify store

### Setup

1. **Install Shopify CLI** (if not already installed):
   ```bash
   cd themes/eyewear-theme
   ./SETUP_LOCAL_PREVIEW.sh
   ```

2. **Login to Shopify**:
   ```bash
   shopify auth login
   ```

3. **Start local development**:
   ```bash
   shopify theme dev --store=your-store.myshopify.com
   ```

### Deployment

Use the deployment script to push changes to your Shopify store:

```bash
cd themes/eyewear-theme
./DEPLOY_THEME.sh
```

## 📚 Documentation

For detailed documentation, see:
- [`themes/eyewear-theme/README.md`](themes/eyewear-theme/README.md) - Full theme documentation
- [`themes/eyewear-theme/QUICK_START.md`](themes/eyewear-theme/QUICK_START.md) - Quick start guide

## ✨ Features

- **Three Purchase Flows**: Frames only, Lenses only, or Complete glasses
- **Prescription Handling**: Optional prescription input and file upload
- **Product Configurator**: Interactive frame and lens selection
- **Modern UI/UX**: Clean, responsive design optimized for eyewear sales
- **Cart Drawer**: Slide-out cart with real-time updates
- **Mobile Optimized**: Fully responsive across all devices

## 🛠️ Technology Stack

- **Shopify Liquid** (Online Store 2.0)
- **Vanilla JavaScript** (ES6 modules)
- **CSS3** (Custom properties, Flexbox, Grid)
- **Progressive Enhancement**

## 📝 License

Proprietary - All rights reserved
