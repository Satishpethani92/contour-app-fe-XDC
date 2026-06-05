#!/bin/bash

# Font Deployment Script
# Usage: ./deploy-font.sh [roboto|bbl]

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP_DIR="$SCRIPT_DIR/App"
SOURCE_DIR="$SCRIPT_DIR/source-fonts"

# Function to display usage
usage() {
    echo "Usage: $0 [roboto|bbl]"
    echo ""
    echo "Options:"
    echo "  roboto  - Deploy with Roboto font (default)"
    echo "  bbl     - Deploy with BBL Sans font"
    exit 1
}

# Function to copy Roboto fonts
deploy_roboto() {
    echo "Deploying Roboto fonts..."
    cp "$SOURCE_DIR/Roboto/Roboto-Light.ttf" "$APP_DIR/Light.ttf"
    cp "$SOURCE_DIR/Roboto/Roboto-Light.woff" "$APP_DIR/Light.woff"
    cp "$SOURCE_DIR/Roboto/Roboto-Regular.ttf" "$APP_DIR/Regular.ttf"
    cp "$SOURCE_DIR/Roboto/Roboto-Regular.woff" "$APP_DIR/Regular.woff"
    cp "$SOURCE_DIR/Roboto/Roboto-Bold.ttf" "$APP_DIR/Bold.ttf"
    cp "$SOURCE_DIR/Roboto/Roboto-Bold.woff" "$APP_DIR/Bold.woff"
    echo "✓ Roboto fonts deployed successfully!"
}

# Function to copy BBL fonts
deploy_bbl() {
    echo "Deploying BBL Sans fonts..."
    # BBL doesn't have a true Light weight, using Regular for both Light and Regular
    cp "$SOURCE_DIR/BBL/BBLSans05-Regular.ttf" "$APP_DIR/Light.ttf"
    cp "$SOURCE_DIR/BBL/BBLSans05-Regular.woff" "$APP_DIR/Light.woff"
    cp "$SOURCE_DIR/BBL/BBLSans05-Regular.ttf" "$APP_DIR/Regular.ttf"
    cp "$SOURCE_DIR/BBL/BBLSans05-Regular.woff" "$APP_DIR/Regular.woff"
    cp "$SOURCE_DIR/BBL/BBLSans05-Medium.ttf" "$APP_DIR/Bold.ttf"
    cp "$SOURCE_DIR/BBL/BBLSans05-Medium.woff" "$APP_DIR/Bold.woff"
    echo "✓ BBL Sans fonts deployed successfully!"
}

# Main script
if [ $# -eq 0 ]; then
    echo "No font specified. Defaulting to Roboto."
    deploy_roboto
    exit 0
fi

case "$1" in
    roboto)
        deploy_roboto
        ;;
    bbl)
        deploy_bbl
        ;;
    *)
        echo "Error: Unknown font option '$1'"
        usage
        ;;
esac

echo ""
echo "Font deployment complete. You can now run 'npm start' or 'npm run build'."
