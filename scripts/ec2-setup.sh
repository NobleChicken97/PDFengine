#!/bin/bash
# LovePdfEngine EC2 Setup Script
# Run this on a fresh Amazon Linux 2023 or Ubuntu 22.04 EC2 instance

set -e

echo "🚀 LovePdfEngine EC2 Setup"
echo "=========================="

# Update system
echo "📦 Updating system packages..."
if command -v dnf &> /dev/null; then
    sudo dnf update -y
    sudo dnf install -y git curl
elif command -v apt &> /dev/null; then
    sudo apt update && sudo apt upgrade -y
    sudo apt install -y git curl
fi

# Install Node.js 20 LTS
echo "📦 Installing Node.js 20 LTS..."
curl -fsSL https://rpm.nodesource.com/setup_20.x | sudo bash - 2>/dev/null || \
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
if command -v dnf &> /dev/null; then
    sudo dnf install -y nodejs
else
    sudo apt install -y nodejs
fi

# Verify Node installation
node --version
npm --version

# Install PM2 globally
echo "📦 Installing PM2..."
sudo npm install -g pm2

# Create app directory
echo "📁 Creating application directory..."
mkdir -p ~/lovepdfengine
mkdir -p ~/logs

# Clone or copy your code (adjust this for your repo)
echo "📂 Setting up application..."
cd ~/lovepdfengine

# If using git:
# git clone https://github.com/YOUR_USERNAME/lovepdfengine.git .

# Create backend directory structure if it doesn't exist
mkdir -p backend

echo "
📋 Next Steps:
1. Copy your backend code to ~/lovepdfengine/backend/
2. Create ~/lovepdfengine/backend/.env with your production settings
3. Run: cd ~/lovepdfengine/backend && npm install && npm run build
4. Start with PM2: pm2 start ecosystem.config.cjs
5. Save PM2 config: pm2 save && pm2 startup

Example .env for production:
---
PORT=3001
NODE_ENV=production
CORS_ORIGIN=https://your-frontend-domain.com
GEMINI_API_KEY=your_key_here
AWS_ACCESS_KEY_ID=your_key
AWS_SECRET_ACCESS_KEY=your_secret
AWS_REGION=ap-south-1
S3_BUCKET=lovepdfengine
---
"

echo "✅ Basic setup complete!"
