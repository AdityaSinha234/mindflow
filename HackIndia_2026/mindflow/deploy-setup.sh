#!/bin/bash
# === MINDFLOW OS - DEPLOYMENT QUICK START ===
# This script helps you get started with deployment

set -e

echo "🚀 MINDFLOW OS - DEPLOYMENT SETUP"
echo "=================================="
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Please install Node.js 18+"
    exit 1
fi

echo "✅ Node.js version: $(node -v)"

# Install dependencies
echo ""
echo "📦 Installing dependencies..."
npm install --quiet
echo "✅ Dependencies installed"

# Check environment
echo ""
echo "🔐 Checking environment configuration..."
if [ -f ".env.local" ]; then
    echo "✅ .env.local found"
else
    echo "⚠️  .env.local not found"
    echo "   Creating from .env.example..."
    cp .env.example .env.local
    echo "   📝 Please edit .env.local with your Supabase credentials"
fi

# Run linting
echo ""
echo "✨ Running linting checks..."
npm run lint
echo "✅ Lint passed"

# Run build
echo ""
echo "🔨 Building for production..."
npm run build
echo "✅ Build successful"

echo ""
echo "=================================="
echo "✅ DEPLOYMENT READY!"
echo "=================================="
echo ""
echo "Next steps:"
echo "1. Edit .env.local with your Supabase credentials"
echo "2. Run the database schema from supabase/schema.sql"
echo "3. Test locally: npm run dev"
echo "4. Deploy: see DEPLOYMENT.md for platform-specific instructions"
echo ""
echo "📚 Documentation:"
echo "   - DEPLOYMENT.md - Complete deployment guide"
echo "   - READY_FOR_DEPLOYMENT.md - Pre-deployment checklist"
echo "   - DEPLOYMENT_SUMMARY.md - What was delivered"
echo ""
