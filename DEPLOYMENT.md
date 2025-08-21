# Deployment Guide - AI Competitor Analyzer

## 🚀 Quick Deploy with Neon Database

### 1. Database Setup (Neon)

1. **Create Neon Account**
   - Visit [Neon Console](https://console.neon.tech)
   - Sign up for free (no credit card required)
   - Create a new project

2. **Get Connection String**
   ```bash
   # From Neon dashboard, copy connection string like:
   postgresql://username:password@ep-example-123456.us-east-1.aws.neon.tech/neondb?sslmode=require
   ```

### 2. Redis Setup

**Option A: Local Redis (Development)**
```bash
# Install Redis
brew install redis  # macOS
sudo apt install redis-server  # Ubuntu

# Start Redis
redis-server
```

**Option B: Redis Cloud (Production)**
1. Go to [Redis Cloud](https://redis.com/try-free/)
2. Create free account and database
3. Get connection string: `redis://username:password@host:port`

### 3. Environment Configuration

```bash
# Copy environment template
cp .env.example .env

# Edit with your values
DATABASE_URL=postgresql://your-neon-connection-string
REDIS_URL=redis://your-redis-connection-string
JWT_SECRET=your-super-secret-jwt-key-min-32-chars
OPENAI_API_KEY=sk-your-openai-key  # Optional
SERP_API_KEY=your-serp-key         # Optional
```

### 4. Local Development

```bash
# Install dependencies
npm run install:all

# Start development servers
npm run dev

# Frontend: http://localhost:3000
# Backend: http://localhost:3001
```

### 5. Production Deployment

#### Option A: Vercel + Railway

**Frontend (Vercel):**
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy frontend
cd frontend
vercel --prod
```

**Backend (Railway):**
1. Go to [Railway](https://railway.app)
2. Connect GitHub repository
3. Deploy backend folder
4. Add environment variables in Railway dashboard

#### Option B: Docker Deployment

```bash
# Build and run with Docker Compose
docker-compose up --build -d
```

#### Option C: Manual VPS Deployment

```bash
# Build applications
npm run build

# Start production server
NODE_ENV=production npm start
```

### 6. Environment Variables for Production

```env
# Required
DATABASE_URL=postgresql://neon-connection-string
REDIS_URL=redis://redis-connection-string
JWT_SECRET=your-production-jwt-secret-min-32-characters
NODE_ENV=production
PORT=3001

# Optional but recommended
OPENAI_API_KEY=sk-your-openai-api-key
SERP_API_KEY=your-serp-api-key
CORS_ORIGIN=https://your-frontend-domain.com

# Frontend
NEXT_PUBLIC_API_URL=https://your-backend-domain.com
```

### 7. Health Checks

Test your deployment:
```bash
# Backend health check
curl https://your-backend-domain.com/health

# Should return:
{
  "status": "OK",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "database": "connected",
  "redis": "connected"
}
```

### 8. Monitoring & Maintenance

**Neon Database:**
- Monitor usage in Neon dashboard
- Set up alerts for connection limits
- Use connection pooling (already configured)

**Application:**
- Monitor logs for errors
- Set up uptime monitoring
- Regular security updates

**Performance:**
- Redis caching reduces database load
- Rate limiting prevents abuse
- Connection pooling optimizes database usage

### 9. Scaling Considerations

**Free Tier Limits:**
- Neon: 512 MB storage, 1 compute unit
- Redis Cloud: 30 MB memory
- Suitable for MVP and testing

**Production Scaling:**
- Upgrade Neon to Pro plan for better performance
- Use Redis Cloud Pro for larger cache
- Consider CDN for static assets
- Implement horizontal scaling if needed

### 10. Security Checklist

- ✅ Use strong JWT secrets (32+ characters)
- ✅ Enable SSL for database connections
- ✅ Set proper CORS origins
- ✅ Use environment variables for secrets
- ✅ Enable rate limiting (already configured)
- ✅ Regular dependency updates
- ✅ Monitor for security vulnerabilities

### 11. Backup Strategy

**Neon Database:**
- Automatic backups included
- Point-in-time recovery available
- Consider manual exports for critical data

**Application Data:**
- User analyses stored in database
- PDF reports stored locally (consider cloud storage for production)

### 12. Troubleshooting

**Common Issues:**

1. **Database Connection Failed**
   - Check DATABASE_URL format
   - Ensure SSL is enabled
   - Verify Neon project is active

2. **Redis Connection Failed**
   - Check REDIS_URL format
   - Ensure Redis server is running
   - Verify network connectivity

3. **OpenAI API Errors**
   - Check API key validity
   - Monitor usage limits
   - Fallback analysis will work without API key

4. **High Memory Usage**
   - Monitor Puppeteer processes
   - Implement cleanup for PDF generation
   - Consider using external PDF service for high volume

---

## 🎉 You're Ready!

Your AI Competitor Analyzer is now deployed with:
- ✅ Neon serverless PostgreSQL database
- ✅ Redis caching for performance
- ✅ AI-powered competitor analysis
- ✅ Beautiful animated frontend
- ✅ Professional PDF reports
- ✅ Production-ready security

Visit your deployed application and start analyzing competitors! 🚀