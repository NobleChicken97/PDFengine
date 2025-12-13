#!/bin/bash
# Deploy script for LovePdfEngine backend
# Run this after making changes to deploy updates

set -e

echo "🚀 Deploying LovePdfEngine Backend"
echo "==================================="

cd ~/lovepdfengine/backend

# Pull latest code (if using git)
# git pull origin main

# Install dependencies
echo "📦 Installing dependencies..."
npm ci --production=false

# Build TypeScript
echo "🔨 Building TypeScript..."
npm run build

# Restart PM2
echo "🔄 Restarting PM2..."
pm2 restart lovepdfengine-api

# Show status
pm2 status

echo "✅ Deployment complete!"
echo "📊 View logs with: pm2 logs lovepdfengine-api"
