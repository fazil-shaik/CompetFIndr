# Neon Database Setup Guide

## 1. Create Neon Account

1. Go to [Neon Console](https://console.neon.tech)
2. Sign up for a free account
3. Create a new project

## 2. Get Connection String

1. In your Neon dashboard, go to "Connection Details"
2. Copy the connection string that looks like:
   ```
   postgresql://username:password@ep-example-123456.us-east-1.aws.neon.tech/neondb?sslmode=require
   ```

## 3. Configure Environment

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Update your `.env` file with your Neon connection string:
   ```env
   DATABASE_URL=postgresql://your-username:your-password@your-endpoint.neon.tech/neondb?sslmode=require
   ```

## 4. Test Connection

Run the backend server to test the connection:
```bash
cd backend
npm run dev
```

You should see:
```
✅ Neon Database connection established
✅ Database tables and indexes initialized
```

## 5. Neon Features Used

- **Serverless**: Automatically scales to zero when not in use
- **Branching**: Create database branches for development
- **Connection Pooling**: Built-in connection pooling
- **SSL**: Secure connections by default
- **Backups**: Automatic backups and point-in-time recovery

## 6. Production Considerations

- Neon free tier includes 512 MB storage and 1 compute unit
- For production, consider upgrading to Pro plan for better performance
- Use connection pooling for high-traffic applications
- Monitor your usage in the Neon dashboard

## 7. Troubleshooting

### Connection Issues
- Ensure your connection string is correct
- Check that SSL is enabled (`sslmode=require`)
- Verify your IP is not blocked (Neon allows all IPs by default)

### Performance
- Use connection pooling (already configured)
- Consider using Neon's read replicas for read-heavy workloads
- Monitor query performance in Neon dashboard

### Development
- Create separate databases for development and production
- Use Neon's branching feature for testing schema changes