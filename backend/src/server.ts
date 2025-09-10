import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { config } from './config';
import { initializeDatabase, pool, redisClient } from './config/database';
import authRoutes from './routes/auth';
import analysisRoutes from './routes/analysis';
import reportRoutes from './routes/reports';
import profileRoutes from './routes/profile';
import socialMediaRoutes from './routes/socialMedia';

const app = express();

// Middleware
app.use(helmet());
app.use(cors({
  origin: config.corsOrigin,
  credentials: true
}));
app.use(morgan('combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', async (req, res) => {
  try {
    // Check database connection
    await pool.query('SELECT 1');
    
    // Check Redis connection (optional)
    let redisStatus = 'disconnected';
    try {
      await redisClient.ping();
      redisStatus = 'connected';
    } catch (redisError) {
      redisStatus = 'disconnected';
    }
    
    res.json({ 
      status: 'OK', 
      timestamp: new Date().toISOString(),
      database: 'connected',
      redis: redisStatus
    });
  } catch (error) {
    res.status(503).json({ 
      status: 'ERROR', 
      timestamp: new Date().toISOString(),
      error: 'Service unavailable'
    });
  }
});

// Test route for social media (no auth required)
app.post('/api/test/social-media-analyze', async (req, res) => {
  try {
    const { companyName, domain } = req.body;

    if (!companyName || !domain) {
      return res.status(400).json({
        error: 'Company name and domain are required'
      });
    }

    const { SocialMediaIntelligenceService } = await import('./services/socialMediaIntelligenceService');
    const analysis = await SocialMediaIntelligenceService.analyzeSocialMediaPresence(
      companyName,
      domain
    );

    return res.json({
      success: true,
      data: analysis
    });
  } catch (error) {
    console.error('Social media analysis error:', error);
    return res.status(500).json({
      error: 'Failed to analyze social media presence'
    });
  }
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/analysis', analysisRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/social-media', socialMediaRoutes);

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Start server
const startServer = async () => {
  try {
    await initializeDatabase();
    
    app.listen(config.port, () => {
      console.log(`Server running on port ${config.port}`);
      console.log(`Environment: ${config.nodeEnv}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();