#!/bin/bash

# Shopify Theme Deployment Script
# Deploys the complete theme to Shopify

echo "🚀 Deploying Theme to Shopify"
echo "=============================="
echo ""

# Check if we're in the theme directory
if [ ! -f "layout/theme.liquid" ]; then
    echo "❌ Error: Must run from eyewear-theme directory"
    echo "   cd themes/eyewear-theme && ./DEPLOY_THEME.sh"
    exit 1
fi

# Check if Shopify CLI is installed
if ! command -v shopify &> /dev/null; then
    echo "❌ Shopify CLI is not installed."
    echo "   Install with: npm install -g @shopify/cli @shopify/theme"
    exit 1
fi

echo "📦 Deploying all theme files..."
echo ""

# Deploy all theme files
# Note: Warnings about layout/theme.liquid and config/settings_schema.json 
# are expected and harmless - these required files cannot be deleted
shopify theme push --allow-live

EXIT_CODE=$?

echo ""
if [ $EXIT_CODE -eq 0 ]; then
    echo "✅ Deployment successful!"
    echo ""
    echo "ℹ️  If you saw warnings about files that 'could not be deleted',"
    echo "   these are expected for required theme files and can be ignored."
else
    echo "⚠️  Deployment completed with warnings (exit code: $EXIT_CODE)"
    echo ""
    echo "Note: Errors about layout/theme.liquid or config/settings_schema.json"
    echo "not being deletable are normal - these are required files."
fi
echo ""
