#!/bin/bash

echo "🚀 Setting up AI Competitor Analyzer for local development..."

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null; then
    echo "❌ PostgreSQL is not installed. Please install it first:"
    echo "   macOS: brew install postgresql"
    echo "   Ubuntu: sudo apt-get install postgresql postgresql-contrib"
    exit 1
fi

# Check if PostgreSQL is running
if ! pg_isready &> /dev/null; then
    echo "❌ PostgreSQL is not running. Please start it:"
    echo "   macOS: brew services start postgresql"
    echo "   Ubuntu: sudo systemctl start postgresql"
    exit 1
fi

# Create database
echo "📊 Creating database..."
createdb competitor_analyzer 2>/dev/null || echo "Database already exists"

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file..."
    cp .env.example .env
    echo "✅ .env file created. Please update it with your configuration."
else
    echo "✅ .env file already exists"
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install
cd frontend && npm install
cd ../backend && npm install
cd ..

echo "✅ Setup complete!"
echo ""
echo "🎯 Next steps:"
echo "1. Update your .env file with your database credentials"
echo "2. Start the development servers: npm run dev"
echo "3. Visit http://localhost:3000 to see the application"
echo ""
echo "Optional:"
echo "- Install Redis for caching: brew install redis (macOS) or sudo apt install redis-server (Ubuntu)"
echo "- Add OpenAI API key to .env for enhanced AI analysis"
echo "- Add SERP API key to .env for advanced SEO data"