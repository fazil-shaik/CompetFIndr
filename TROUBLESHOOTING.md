# Troubleshooting Guide

## Authentication Issues

### Problem: Register/Login not working

**Symptoms:**
- No response from `/api/auth/register` or `/api/auth/login`
- 500 Internal Server Error
- Connection refused errors

**Solutions:**

1. **Check Database Connection**
   ```bash
   npm run test:db
   ```
   This will test your database connection and create tables if needed.

2. **Verify Environment Variables**
   ```bash
   # Check if .env file exists
   ls -la .env
   
   # Check database URL
   echo $DATABASE_URL
   ```

3. **Check PostgreSQL is Running**
   ```bash
   # macOS
   brew services list | grep postgresql
   brew services start postgresql
   
   # Ubuntu
   sudo systemctl status postgresql
   sudo systemctl start postgresql
   ```

4. **Create Database Manually**
   ```bash
   # Connect to PostgreSQL
   psql postgres
   
   # Create database
   CREATE DATABASE competitor_analyzer;
   
   # Exit
   \q
   ```

5. **Check Server Logs**
   ```bash
   cd backend
   npm run dev
   ```
   Look for error messages in the console.

## Common Error Messages

### "relation 'users' does not exist"
**Solution:** Run the database test script to create tables:
```bash
npm run test:db
```

### "password authentication failed"
**Solution:** Update your `.env` file with correct database credentials:
```env
DATABASE_URL=postgresql://your_username:your_password@localhost:5432/competitor_analyzer
```

### "connect ECONNREFUSED 127.0.0.1:5432"
**Solution:** PostgreSQL is not running. Start it:
```bash
# macOS
brew services start postgresql

# Ubuntu
sudo systemctl start postgresql
```

### "Redis connection failed"
**Solution:** Redis is optional for development. The app will work without it, but you can install it:
```bash
# macOS
brew install redis
brew services start redis

# Ubuntu
sudo apt install redis-server
sudo systemctl start redis-server
```

## Frontend Issues

### Problem: CORS errors

**Solution:** Make sure your backend is running on port 3001 and frontend on port 3000.

### Problem: API calls failing

**Solution:** Check that `NEXT_PUBLIC_API_URL` in your `.env` file points to the correct backend URL:
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

## Quick Setup for Local Development

1. **Install PostgreSQL**
   ```bash
   # macOS
   brew install postgresql
   brew services start postgresql
   
   # Ubuntu
   sudo apt-get install postgresql postgresql-contrib
   sudo systemctl start postgresql
   ```

2. **Create Database**
   ```bash
   createdb competitor_analyzer
   ```

3. **Setup Project**
   ```bash
   npm run setup
   ```

4. **Test Database**
   ```bash
   npm run test:db
   ```

5. **Start Development**
   ```bash
   npm run dev
   ```

## Health Check

Visit `http://localhost:3001/health` to check if your backend is running properly. You should see:

```json
{
  "status": "OK",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "database": "connected",
  "redis": "connected" // or "disconnected" if Redis is not available
}
```

## Still Having Issues?

1. **Check the logs** - Look at the console output when starting the backend
2. **Verify ports** - Make sure ports 3000 and 3001 are not in use by other applications
3. **Check firewall** - Ensure your firewall isn't blocking the connections
4. **Try a different database** - You can use Neon DB (see DEPLOYMENT.md) instead of local PostgreSQL

## Getting Help

If you're still having issues:

1. Check the console logs for specific error messages
2. Run `npm run test:db` to verify database connectivity
3. Make sure all environment variables are set correctly
4. Try restarting both frontend and backend servers