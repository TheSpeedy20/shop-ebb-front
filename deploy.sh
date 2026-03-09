#!/bin/bash

# ===========================================
# EBB-SHOP Frontend Deployment Script
# ===========================================
# Usage: ./deploy.sh
# Run this on your VPS after uploading new code

set -e  # Exit on error

echo "🚀 Starting EBB-SHOP Frontend Deployment..."

# Configuration
APP_DIR="/home/deploy/apps/ebb-shop/frontend"
WEB_DIR="/var/www/ebb-shop"
BACKUP_DIR="/home/deploy/backups"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if running as deploy user
if [ "$USER" != "deploy" ]; then
    echo -e "${RED}❌ Please run as 'deploy' user${NC}"
    exit 1
fi

cd $APP_DIR

# Option 1: If you build on the server
if [ -f "package.json" ]; then
    # Create backup of current build
    if [ -d "$WEB_DIR" ] && [ "$(ls -A $WEB_DIR 2>/dev/null)" ]; then
        echo -e "${YELLOW}📦 Creating backup of current build...${NC}"
        mkdir -p $BACKUP_DIR
        BACKUP_NAME="frontend_$(date +%Y%m%d_%H%M%S)"
        sudo cp -r $WEB_DIR $BACKUP_DIR/$BACKUP_NAME 2>/dev/null || true
        echo -e "${GREEN}✓ Backup created: $BACKUP_DIR/$BACKUP_NAME${NC}"
    fi

    # Install dependencies
    echo -e "${YELLOW}📚 Installing dependencies...${NC}"
    npm install --silent

    # Build
    echo -e "${YELLOW}🔨 Building frontend...${NC}"
    npm run build

    if [ -d "build" ] && [ -f "build/index.html" ]; then
        echo -e "${GREEN}✓ Build completed successfully${NC}"
    else
        echo -e "${RED}❌ Build failed - no build directory or index.html${NC}"
        exit 1
    fi
fi

# Deploy to web directory
echo -e "${YELLOW}🚀 Deploying to web directory...${NC}"
sudo rm -rf $WEB_DIR/*
sudo cp -r build/* $WEB_DIR/

# Set correct permissions
echo -e "${YELLOW}🔐 Setting permissions...${NC}"
sudo chown -R www-data:www-data $WEB_DIR
sudo chmod -R 755 $WEB_DIR

# Test Nginx configuration
echo -e "${YELLOW}🔧 Testing Nginx configuration...${NC}"
sudo nginx -t

# Reload Nginx (not restart - zero downtime)
echo -e "${YELLOW}🔄 Reloading Nginx...${NC}"
sudo systemctl reload nginx

# Clean old backups (keep last 5)
echo -e "${YELLOW}🧹 Cleaning old backups...${NC}"
cd $BACKUP_DIR 2>/dev/null || true
ls -dt frontend_* 2>/dev/null | tail -n +6 | xargs rm -rf 2>/dev/null || true

echo ""
echo -e "${GREEN}✅ Frontend deployment completed successfully!${NC}"
echo "================================================"
echo "Your site should be live at: https://ebb-shop.be"
