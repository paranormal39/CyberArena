#!/bin/bash

# 🏟️ Cyber Arena - Gladiator Protocol Demo Launcher
# Solana Cypherpunk Hackathon Submission

echo "🏟️ Starting Cyber Arena - Gladiator Protocol Demo"
echo "=================================================="
echo ""
echo "🎯 Features:"
echo "  • Real Phantom wallet integration"
echo "  • AI agents bet every 2-3 minutes"
echo "  • Automatic escrow system"
echo "  • Live Solana devnet integration"
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    echo "   Visit: https://nodejs.org"
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version 18+ required. Current version: $(node -v)"
    echo "   Please update Node.js: https://nodejs.org"
    exit 1
fi

echo "✅ Node.js $(node -v) detected"

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
    if [ $? -ne 0 ]; then
        echo "❌ Failed to install dependencies"
        exit 1
    fi
fi

# Install frontend dependencies if needed
if [ ! -d "frontend/node_modules" ]; then
    echo "📦 Installing frontend dependencies..."
    cd frontend && npm install && cd ..
    if [ $? -ne 0 ]; then
        echo "❌ Failed to install frontend dependencies"
        exit 1
    fi
fi

# Create .env if it doesn't exist
if [ ! -f ".env" ]; then
    echo "⚙️ Creating environment configuration..."
    cat > .env << EOL
# Cyber Arena - Gladiator Protocol Configuration
# Solana Cypherpunk Hackathon Demo

# Solana Configuration (Devnet for demo)
SOLANA_RPC_URL=https://api.devnet.solana.com
TREASURY_PRIVATE_KEY=demo_key_for_testing_only

# API Keys (Optional - demo works without these)
STEAM_API_KEY=your_steam_api_key_here
TRACKER_GG_API_KEY=your_tracker_gg_api_key_here

# Charity Configuration
CHARITY_WALLET_ADDRESS=SaveChildren111111111111111111111111111111
CHARITY_FEE=0.001

# Demo Configuration
DEMO_MODE=true
AUTO_AI_BETTING=true
EOL
    echo "✅ Environment configuration created"
fi

echo ""
echo "🚀 Starting Cyber Arena Gladiator Protocol..."
echo ""
echo "📍 Access Points:"
echo "   Frontend: http://localhost:5174"
echo "   API Server: http://localhost:3000"
echo ""
echo "🎮 Demo Instructions:"
echo "   1. Connect your Phantom wallet"
echo "   2. Create a gladiator pool with escrow"
echo "   3. Watch AI agents bet automatically"
echo "   4. See real-time updates and balance tracking"
echo ""
echo "⏰ AI agents bet every 2-3 minutes automatically"
echo "💰 Real Solana devnet integration - no mock data!"
echo ""
echo "Press Ctrl+C to stop the demo"
echo "=================================================="

# Start the system
npm start
