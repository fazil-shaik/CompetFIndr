"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const socialMediaIntelligenceService_1 = require("../services/socialMediaIntelligenceService");
const auth_1 = require("../middleware/auth");
const rateLimiter_1 = require("../middleware/rateLimiter");
const router = express_1.default.Router();
router.use(auth_1.authenticateToken);
router.use(rateLimiter_1.apiRateLimit);
router.post('/analyze', async (req, res) => {
    try {
        const { companyName, domain } = req.body;
        if (!companyName || !domain) {
            return res.status(400).json({
                error: 'Company name and domain are required'
            });
        }
        const analysis = await socialMediaIntelligenceService_1.SocialMediaIntelligenceService.analyzeSocialMediaPresence(companyName, domain);
        return res.json({
            success: true,
            data: analysis
        });
    }
    catch (error) {
        console.error('Social media analysis error:', error);
        return res.status(500).json({
            error: 'Failed to analyze social media presence'
        });
    }
});
router.get('/platforms/:domain', async (req, res) => {
    try {
        const { domain } = req.params;
        const companyName = domain.replace('www.', '').split('.')[0];
        const analysis = await socialMediaIntelligenceService_1.SocialMediaIntelligenceService.analyzeSocialMediaPresence(companyName, domain);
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
    }
    catch (error) {
        console.error('Error getting social media platforms:', error);
        res.status(500).json({
            error: 'Failed to get social media platforms'
        });
    }
});
router.get('/engagement/:domain', async (req, res) => {
    try {
        const { domain } = req.params;
        const companyName = domain.replace('www.', '').split('.')[0];
        const analysis = await socialMediaIntelligenceService_1.SocialMediaIntelligenceService.analyzeSocialMediaPresence(companyName, domain);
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
    }
    catch (error) {
        console.error('Error getting engagement metrics:', error);
        res.status(500).json({
            error: 'Failed to get engagement metrics'
        });
    }
});
router.get('/content/:domain', async (req, res) => {
    try {
        const { domain } = req.params;
        const companyName = domain.replace('www.', '').split('.')[0];
        const analysis = await socialMediaIntelligenceService_1.SocialMediaIntelligenceService.analyzeSocialMediaPresence(companyName, domain);
        res.json({
            success: true,
            data: {
                contentStrategy: analysis.contentStrategy,
                viralContent: analysis.viralContent,
                contentThemes: analysis.platforms.reduce((themes, platform) => {
                    themes[platform.platform] = platform.contentThemes;
                    return themes;
                }, {})
            }
        });
    }
    catch (error) {
        console.error('Error getting content analysis:', error);
        res.status(500).json({
            error: 'Failed to get content analysis'
        });
    }
});
router.get('/insights/:domain', async (req, res) => {
    try {
        const { domain } = req.params;
        const companyName = domain.replace('www.', '').split('.')[0];
        const analysis = await socialMediaIntelligenceService_1.SocialMediaIntelligenceService.analyzeSocialMediaPresence(companyName, domain);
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
    }
    catch (error) {
        console.error('Error getting competitive insights:', error);
        res.status(500).json({
            error: 'Failed to get competitive insights'
        });
    }
});
exports.default = router;
//# sourceMappingURL=socialMedia.js.map