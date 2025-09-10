import express from 'express';
import { SocialMediaIntelligenceService } from '../services/socialMediaIntelligenceService';
import { authenticateToken } from '../middleware/auth';
import { apiRateLimit } from '../middleware/rateLimiter';

const router = express.Router();

// Test route without authentication (for development only)
router.post('/test-analyze', async (req, res) => {
    try {
        const { companyName, domain } = req.body;

        if (!companyName || !domain) {
            return res.status(400).json({
                error: 'Company name and domain are required'
            });
        }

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

// Apply authentication and rate limiting to all other routes
router.use(authenticateToken);
router.use(apiRateLimit);

/**
 * @route POST /api/social-media/analyze
 * @desc Analyze social media presence for a company
 * @access Private
 */
router.post('/analyze', async (req, res) => {
    try {
        const { companyName, domain } = req.body;

        if (!companyName || !domain) {
            return res.status(400).json({
                error: 'Company name and domain are required'
            });
        }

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

/**
 * @route GET /api/social-media/platforms/:domain
 * @desc Get social media platforms for a domain
 * @access Private
 */
router.get('/platforms/:domain', async (req, res) => {
    try {
        const { domain } = req.params;
        const companyName = domain.replace('www.', '').split('.')[0];

        const analysis = await SocialMediaIntelligenceService.analyzeSocialMediaPresence(
            companyName,
            domain
        );

        res.json({
            success: true,
            data: {
                platforms: analysis.platforms.map(platform => ({
                    platform: platform.platform,
                    handle: platform.handle,
                    url: platform.url,
                    followers: platform.followers,
                    engagementRate: platform.engagementRate
                }))
            }
        });
    } catch (error) {
        console.error('Error getting social media platforms:', error);
        res.status(500).json({
            error: 'Failed to get social media platforms'
        });
    }
});

/**
 * @route GET /api/social-media/engagement/:domain
 * @desc Get engagement metrics for a domain's social media
 * @access Private
 */
router.get('/engagement/:domain', async (req, res) => {
    try {
        const { domain } = req.params;
        const companyName = domain.replace('www.', '').split('.')[0];

        const analysis = await SocialMediaIntelligenceService.analyzeSocialMediaPresence(
            companyName,
            domain
        );

        res.json({
            success: true,
            data: {
                overallEngagement: analysis.overallEngagement,
                bestPerformingPlatform: analysis.bestPerformingPlatform,
                platformEngagement: analysis.platforms.map(platform => ({
                    platform: platform.platform,
                    engagementRate: platform.engagementRate,
                    avgLikes: platform.avgLikes,
                    avgComments: platform.avgComments,
                    avgShares: platform.avgShares
                }))
            }
        });
    } catch (error) {
        console.error('Error getting engagement metrics:', error);
        res.status(500).json({
            error: 'Failed to get engagement metrics'
        });
    }
});

/**
 * @route GET /api/social-media/content/:domain
 * @desc Get content analysis for a domain's social media
 * @access Private
 */
router.get('/content/:domain', async (req, res) => {
    try {
        const { domain } = req.params;
        const companyName = domain.replace('www.', '').split('.')[0];

        const analysis = await SocialMediaIntelligenceService.analyzeSocialMediaPresence(
            companyName,
            domain
        );

        res.json({
            success: true,
            data: {
                contentStrategy: analysis.contentStrategy,
                viralContent: analysis.viralContent,
                contentThemes: analysis.platforms.reduce((themes, platform) => {
                    themes[platform.platform] = platform.contentThemes;
                    return themes;
                }, {} as any)
            }
        });
    } catch (error) {
        console.error('Error getting content analysis:', error);
        res.status(500).json({
            error: 'Failed to get content analysis'
        });
    }
});

/**
 * @route GET /api/social-media/insights/:domain
 * @desc Get competitive insights for a domain's social media
 * @access Private
 */
router.get('/insights/:domain', async (req, res) => {
    try {
        const { domain } = req.params;
        const companyName = domain.replace('www.', '').split('.')[0];

        const analysis = await SocialMediaIntelligenceService.analyzeSocialMediaPresence(
            companyName,
            domain
        );

        res.json({
            success: true,
            data: {
                competitiveInsights: analysis.competitiveInsights,
                recommendations: [
                    ...analysis.competitiveInsights.opportunities.map(opp => ({
                        type: 'opportunity',
                        description: opp,
                        priority: 'medium'
                    })),
                    ...analysis.competitiveInsights.weaknesses.map(weakness => ({
                        type: 'improvement',
                        description: `Address: ${weakness}`,
                        priority: 'high'
                    }))
                ]
            }
        });
    } catch (error) {
        console.error('Error getting competitive insights:', error);
        res.status(500).json({
            error: 'Failed to get competitive insights'
        });
    }
});

export default router;