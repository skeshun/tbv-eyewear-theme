#!/bin/bash

# Shopify Theme Local Preview Setup Script
# This script helps you set up local preview for your Shopify theme

echo "🎨 Shopify Theme Local Preview Setup"
echo "===================================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed."
    echo "   Please install Node.js 14+ from: https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js found: $(node --version)"
echo ""

# Check if Shopify CLI is installed
if ! command -v shopify &> /dev/null; then
    echo "📦 Installing Shopify CLI..."
    pnpm add -g @shopify/cli @shopify/theme
    
    if [ $? -ne 0 ]; then
        echo "❌ Failed to install Shopify CLI"
        echo "   Try: sudo npm install -g @shopify/cli @shopify/theme"
        exit 1
    fi
    
    echo "✅ Shopify CLI installed successfully"
else
    echo "✅ Shopify CLI already installed: $(shopify version)"
fi

echo ""
echo "🚀 Next Steps:"
echo "=============="
echo ""
echo "1. Login to Shopify:"
echo "   shopify auth login"
echo ""
echo "2. Start local preview:"
echo "   shopify theme dev --store=your-store.myshopify.com"
echo ""
echo "   Replace 'your-store' with your actual Shopify store name"
echo ""
echo "3. The preview will open automatically in your browser"
echo ""
echo "📖 For more details, see LOCAL_PREVIEW.md"
echo ""
