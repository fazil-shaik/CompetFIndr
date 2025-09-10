# CompeteAI - AI-Powered Competitor Analysis

A comprehensive AI-powered competitor analysis tool that helps businesses identify strengths, weaknesses, opportunities, and threats of their competitors by analyzing public data from websites, SEO metrics, and customer reviews.

## 🚀 Features

- **AI-Powered SWOT Analysis**: Get detailed insights on competitor strengths, weaknesses, and opportunities
- **Multi-Source Data Collection**: Analyze websites, SEO metrics, and customer reviews
- **Social Media Intelligence**: Comprehensive analysis of competitor social media presence across LinkedIn, Twitter, Facebook, and Instagram
- **Real-time Progress Tracking**: Monitor analysis progress with live updates
- **Professional PDF Reports**: Export comprehensive reports for sharing
- **Responsive Dashboard**: Beautiful, animated interface with gradient backgrounds
- **User Authentication**: Secure account management with JWT tokens
- **Analysis History**: Track and revisit previous analyses
- **Performance Optimized**: Redis caching and rate limiting for scalability

## 🛠 Tech Stack

### Frontend
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first CSS framework
- **Framer Motion** - Smooth animations and transitions
- **React Hook Form** - Form handling with validation
- **Axios** - HTTP client for API requests

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **TypeScript** - Type-safe server development
- **PostgreSQL** - Primary database
- **Redis** - Caching and session storage
- **Puppeteer** - Web scraping and PDF generation
- **OpenAI GPT-4** - AI-powered analysis (optional)
- **JWT** - Authentication tokens

## 📋 Prerequisites

- Node.js 18+ and npm
- Neon Database account (free tier available)
- Redis 6+ (or Redis Cloud for production)
- (Optional) OpenAI API key for enhanced AI analysis
- (Optional) SERP API key for advanced SEO data

## 🚀 Quick Start

### 1. Clone the Repository
```bash
git clone <repository-url>
cd ai-competitor-analyzer
```

### 2. Install Dependencies
```bash
# Install root dependencies
npm install

# Install all project dependencies
npm run install:all
```

### 3. Environment Setup
```bash
# Copy environment template
cp .env.example .env

# Edit .env with your configuration
nano .env
```

### 4. Database Setup

#### Option A: Local PostgreSQL (Recommended for Development)
```bash
# Install PostgreSQL
brew install postgresql          # macOS
sudo apt install postgresql      # Ubuntu

# Start PostgreSQL
brew services start postgresql   # macOS
sudo systemctl start postgresql  # Ubuntu

# Create database
createdb competitor_analyzer

# Test database connection
npm run test:db
```

#### Option B: Neon Database (Cloud)
1. Go to [Neon Console](https://console.neon.tech) and create a free account
2. Create a new project (choose a region close to your users)
3. Copy the connection string from "Connection Details"
4. Add it to your `.env` file as `DATABASE_URL`

> 💡 **Tip**: See [scripts/setup-neon.md](scripts/setup-neon.md) for detailed setup instructions

#### Redis Setup (Optional)
```bash
# Install and start Redis (optional for development)
brew install redis && brew services start redis     # macOS
sudo apt install redis-server && sudo systemctl start redis-server  # Ubuntu
```

### 5. Start Development Servers
```bash
# Quick setup (recommended)
npm run setup

# Test database connection
npm run test:db

# Start both frontend and backend
npm run dev

# Or start individually
npm run dev:frontend  # Frontend on http://localhost:3000
npm run dev:backend   # Backend on http://localhost:3001
```

### 🚨 Having Issues?
See [TROUBLESHOOTING.md](TROUBLESHOOTING.md) for common issues and solutions.

## 🔧 Configuration

### Required Environment Variables
```env
DATABASE_URL=postgresql://username:password@ep-example-123456.us-east-1.aws.neon.tech/neondb?sslmode=require
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-secret-key
```

### Optional Environment Variables
```env
OPENAI_API_KEY=your-openai-key  # For enhanced AI analysis
SERP_API_KEY=your-serp-key      # For advanced SEO data
```

## 📖 Usage

### 1. Create Account
- Visit http://localhost:3000
- Click "Get Started" to create a new account
- Or use "Sign In" if you already have an account

### 2. Start Analysis
- Enter 1-5 competitor URLs
- Click "Start Analysis"
- Monitor real-time progress

### 3. View Results
- Explore detailed SWOT analysis for each competitor
- View SEO metrics, review summaries, and insights
- Export professional PDF reports

### 4. View Social Media Intelligence
- Analyze competitor social media presence across major platforms
- Track engagement rates, posting frequency, and content themes
- Identify viral content and successful campaigns
- Get competitive insights and recommendations

### 5. Manage History
- Access previous analyses from the History tab
- Re-download reports or view past results

## 🏗 Project Structure

```
ai-competitor-analyzer/
├── frontend/                 # Next.js frontend application
│   ├── src/
│   │   ├── app/             # Next.js app router pages
│   │   ├── components/      # React components
│   │   ├── lib/            # Utility libraries
│   │   └── types/          # TypeScript type definitions
│   └── package.json
├── backend/                 # Node.js backend API
│   ├── src/
│   │   ├── config/         # Database and app configuration
│   │   ├── middleware/     # Express middleware
│   │   ├── routes/         # API route handlers
│   │   ├── services/       # Business logic services
│   │   └── types/          # TypeScript type definitions
│   └── package.json
└── package.json            # Root package.json
```

## 🔍 API Endpoints

### Authentication
- `POST /api/auth/register` - Create new account
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Analysis
- `POST /api/analysis/start` - Start competitor analysis
- `GET /api/analysis/:id/status` - Check analysis progress
- `GET /api/analysis/:id/results` - Get analysis results
- `GET /api/analysis/history` - Get user's analysis history

### Reports
- `POST /api/reports/:id/export` - Generate PDF report
- `GET /api/reports/download/:fileName` - Download PDF report

## 🧪 Testing

```bash
# Run frontend tests
npm run test:frontend

# Run backend tests
npm run test:backend

# Run all tests
npm test
```

## 🚀 Production Deployment

### 1. Build Applications
```bash
npm run build
```

### 2. Environment Setup
- Set `NODE_ENV=production`
- Configure production database
- Set secure JWT secret
- Configure CORS origins

### 3. Start Production Server
```bash
npm start
```

## 📊 Performance Features

- **Redis Caching**: SEO data, reviews, and scraped content cached for faster subsequent analyses
- **Rate Limiting**: API endpoints protected against abuse
- **Connection Pooling**: Efficient database connections
- **Error Handling**: Comprehensive error logging and user-friendly messages
- **Queue Management**: Background processing for analysis tasks

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Rate limiting on sensitive endpoints
- Input validation and sanitization
- CORS protection
- Helmet.js security headers

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support, email support@competeai.com or create an issue in the repository.

## 🙏 Acknowledgments

- OpenAI for GPT-4 API
- SERP API for SEO data
- All open-source contributors

---

Built with ❤️ by the CompeteAI Team