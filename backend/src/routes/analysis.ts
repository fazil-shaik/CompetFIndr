import { Router, Response } from 'express';
import Joi from 'joi';
import { AnalysisOrchestrator } from '../services/analysisOrchestrator';
import { CompetitorDiscoveryService } from '../services/competitorDiscoveryService';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = Router();

const startAnalysisSchema = Joi.object({
  urls: Joi.array().items(Joi.string().uri()).min(1).max(5).required()
});

const discoverCompetitorsSchema = Joi.object({
  industry: Joi.string().min(1).max(100).required(),
  keywords: Joi.array().items(Joi.string().min(1).max(50)).min(1).max(10).required(),
  location: Joi.string().max(50).optional(),
  excludeDomains: Joi.array().items(Joi.string()).optional()
});

// Start analysis
router.post('/start', authenticateToken, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { error, value } = startAnalysisSchema.validate(req.body);
    if (error) {
      res.status(400).json({ error: error.details[0].message });
      return;
    }

    if (!req.user) {
      res.status(401).json({ error: 'User not authenticated' });
      return;
    }

    const { urls } = value;
    const result = await AnalysisOrchestrator.startAnalysis(urls, req.user.id);
    
    res.json(result);
  } catch (error: any) {
    console.error('Start analysis error:', error);
    res.status(500).json({ error: error.message || 'Failed to start analysis' });
  }
});

// Get analysis status
router.get('/:id/status', authenticateToken, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const result = await AnalysisOrchestrator.getAnalysisStatus(id);
    
    res.json(result);
  } catch (error: any) {
    console.error('Get analysis status error:', error);
    res.status(500).json({ error: 'Failed to get analysis status' });
  }
});

// Get analysis results
router.get('/:id/results', authenticateToken, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const result = await AnalysisOrchestrator.getAnalysisStatus(id);
    
    if (result.status !== 'completed') {
      res.status(202).json({
        message: 'Analysis not completed yet',
        status: result.status,
        progress: result.progress
      });
      return;
    }
    
    res.json(result);
  } catch (error: any) {
    console.error('Get analysis results error:', error);
    res.status(500).json({ error: 'Failed to get analysis results' });
  }
});

// Get user analyses
router.get('/history', authenticateToken, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'User not authenticated' });
      return;
    }

    const analyses = await AnalysisOrchestrator.getUserAnalyses(req.user.id);
    res.json({ analyses });
  } catch (error: any) {
    console.error('Get user analyses error:', error);
    res.status(500).json({ error: 'Failed to get user analyses' });
  }
});

// Discover competitors
router.post('/discover-competitors', authenticateToken, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'User not authenticated' });
      return;
    }

    const { error, value } = discoverCompetitorsSchema.validate(req.body);
    if (error) {
      res.status(400).json({ error: error.details[0].message });
      return;
    }

    const competitors = await CompetitorDiscoveryService.discoverCompetitors(value);
    
    res.json({ competitors });
  } catch (error: any) {
    console.error('Discover competitors error:', error);
    res.status(500).json({ error: error.message || 'Failed to discover competitors' });
  }
});

// Get competitor insights
router.get('/competitor-insights/:domain', authenticateToken, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'User not authenticated' });
      return;
    }

    const { domain } = req.params;
    const insights = await CompetitorDiscoveryService.getCompetitorInsights(domain);
    
    res.json({ insights });
  } catch (error: any) {
    console.error('Get competitor insights error:', error);
    res.status(500).json({ error: 'Failed to get competitor insights' });
  }
});

export default router;
