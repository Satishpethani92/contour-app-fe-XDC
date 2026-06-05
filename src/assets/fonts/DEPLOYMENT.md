# Font Deployment Guide

This directory contains a generic font system that allows you to deploy the application with different fonts without code changes.

## Directory Structure

```
src/assets/fonts/
├── App/                    ← Active font files (used by the application)
│   ├── Light.ttf
│   ├── Light.woff
│   ├── Regular.ttf
│   ├── Regular.woff
│   ├── Bold.ttf
│   └── Bold.woff
└── source-fonts/           ← Source fonts available for deployment
    ├── Roboto/             ← Roboto font files
    └── BBL/                ← BBL Sans font files
```

## How It Works

The application CSS references fonts in the `App/` folder with generic names:
- `Light.ttf` / `Light.woff` (font-weight: 300)
- `Regular.ttf` / `Regular.woff` (font-weight: 400)
- `Bold.ttf` / `Bold.woff` (font-weight: 700)

Before building or running the application, copy the desired font files from `source-fonts/` to `App/` with the correct generic names.

## Deployment Instructions

### Option 1: Deploy with Roboto (Default)

```bash
cd src/assets/fonts
cp source-fonts/Roboto/Roboto-Light.ttf App/Light.ttf
cp source-fonts/Roboto/Roboto-Light.woff App/Light.woff
cp source-fonts/Roboto/Roboto-Regular.ttf App/Regular.ttf
cp source-fonts/Roboto/Roboto-Regular.woff App/Regular.woff
cp source-fonts/Roboto/Roboto-Bold.ttf App/Bold.ttf
cp source-fonts/Roboto/Roboto-Bold.woff App/Bold.woff
```

### Option 2: Deploy with BBL Sans

```bash
cd src/assets/fonts
# BBL doesn't have a true "Light" weight, so use Regular for light variant
cp source-fonts/BBL/BBLSans05-Regular.ttf App/Light.ttf
cp source-fonts/BBL/BBLSans05-Regular.woff App/Light.woff
cp source-fonts/BBL/BBLSans05-Regular.ttf App/Regular.ttf
cp source-fonts/BBL/BBLSans05-Regular.woff App/Regular.woff
cp source-fonts/BBL/BBLSans05-Medium.ttf App/Bold.ttf
cp source-fonts/BBL/BBLSans05-Medium.woff App/Bold.woff
```

### Using the Deployment Script

A convenience script is provided for quick font switching:

```bash
# Deploy with Roboto
./src/assets/fonts/deploy-font.sh roboto

# Deploy with BBL
./src/assets/fonts/deploy-font.sh bbl
```

## Adding New Fonts

To add a new font option:

1. Create a new directory under `source-fonts/` (e.g., `source-fonts/NewFont/`)
2. Add the font files with appropriate weights
3. Update the deployment script or create manual copy commands
4. Ensure you have Light (300), Regular (400), and Bold (700) variants

## Build Process

After copying the desired fonts to the `App/` directory:

```bash
# For development
npm start

# For production build
npm run build
```

The application will use whichever fonts are currently in the `App/` folder.

## Important Notes

- Always copy fonts BEFORE running `npm start` or `npm run build`
- The `App/` folder must contain all 6 required font files (3 .ttf + 3 .woff)
- The application references the font as "App Font" in CSS
- Font changes require rebuilding the application
