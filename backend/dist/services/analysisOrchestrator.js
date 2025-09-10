"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnalysisOrchestrator = void 0;
const uuid_1 = require("uuid");
const database_1 = require("../config/database");
const urlValidationService_1 = require("./urlValidationService");
const webScrapingService_1 = require("./webScrapingService");
const seoDataService_1 = require("./seoDataService");
const reviewAggregatorService_1 = require("./reviewAggregatorService");
const aiAnalysisService_1 = require("./aiAnalysisService");
const competitorDiscoveryService_1 = require("./competitorDiscoveryService");
const socialMediaIntelligenceService_1 = require("./socialMediaIntelligenceService");
class AnalysisOrchestrator {
    static async startAnalysis(urls, userId) {
        const analysisId = (0, uuid_1.v4)();
        try {
            await database_1.pool.query('INSERT INTO analyses (id, user_id, competitor_urls, status) VALUES ($1, $2, $3, $4)', [analysisId, userId, urls, 'processing']);
            await database_1.redisClient.set(`analysis:${analysisId}:progress`, '0');
            await database_1.redisClient.set(`analysis:${analysisId}:status`, 'processing');
            this.processAnalysis(analysisId, urls, userId).catch(error => {
                console.error('Analysis processing error:', error);
                this.updateAnalysisStatus(analysisId, 'failed');
            });
            return {
                analysisId,
                status: 'started'
            };
        }
        catch (error) {
            console.error('Error starting analysis:', error);
            throw new Error('Failed to start analysis');
        }
    }
    static async getAnalysisStatus(analysisId) {
        try {
            const status = await database_1.redisClient.get(`analysis:${analysisId}:status`);
            const progress = await database_1.redisClient.get(`analysis:${analysisId}:progress`);
            if (status === 'completed') {
                const result = await database_1.pool.query('SELECT competitors, summary FROM analyses WHERE id = $1', [analysisId]);
                if (result.rows.length > 0) {
                    return {
                        analysisId,
                        status: 'completed',
                        progress: 100,
                        competitors: result.rows[0].competitors,
                        summary: result.rows[0].summary
                    };
                }
            }
            return {
                analysisId,
                status: status || 'processing',
                progress: parseInt(progress || '0')
            };
        }
        catch (error) {
            console.error('Error getting analysis status:', error);
            return {
                analysisId,
                status: 'failed'
            };
        }
    }
    static async processAnalysis(analysisId, urls, userId) {
        try {
            await this.updateProgress(analysisId, 10);
            const validationResults = await urlValidationService_1.URLValidationService.validateUrls(urls);
            const validUrls = urlValidationService_1.URLValidationService.filterValidUrls(validationResults);
            if (validUrls.length === 0) {
                throw new Error('No valid URLs provided');
            }
            const competitors = [];
            const progressPerUrl = 60 / validUrls.length;
            for (let i = 0; i < validUrls.length; i++) {
                const url = validUrls[i];
                const domain = new URL(url).hostname;
                const companyName = new URL(url).hostname.replace('www.', '').split('.')[0];
                const scrapedData = await webScrapingService_1.WebScrapingService.scrapeWebsite(url);
                const seoData = await seoDataService_1.SEODataService.getSEOData(url);
                const reviewData = await reviewAggregatorService_1.ReviewAggregatorService.getReviews(url);
                let socialMediaAnalysis;
                try {
                    socialMediaAnalysis = await socialMediaIntelligenceService_1.SocialMediaIntelligenceService.analyzeSocialMediaPresence(scrapedData.title || companyName, domain);
                }
                catch (error) {
                    console.error(`Error getting social media analysis for ${domain}:`, error);
                    socialMediaAnalysis = undefined;
                }
                let competitorInsights;
                try {
                    competitorInsights = await competitorDiscoveryService_1.CompetitorDiscoveryService.getCompetitorInsights(domain);
                }
                catch (error) {
                    console.error(`Error getting insights for ${domain}:`, error);
                    competitorInsights = {
                        strengths: [],
                        weaknesses: [],
                        opportunities: [],
                        threats: []
                    };
                }
                competitors.push({
                    id: (0, uuid_1.v4)(),
                    url,
                    companyName: scrapedData.title || companyName,
                    scrapedData,
                    seoMetrics: seoData,
                    reviewSummary: reviewData,
                    socialMediaAnalysis,
                    competitorInsights,
                    lastAnalyzed: new Date()
                });
                await this.updateProgress(analysisId, 10 + (i + 1) * progressPerUrl);
            }
            await this.updateProgress(analysisId, 80);
            const analysisResults = await aiAnalysisService_1.AIAnalysisService.analyzeCompetitors(competitors);
            await this.updateProgress(analysisId, 90);
            await database_1.pool.query('UPDATE analyses SET competitors = $1, summary = $2, status = $3 WHERE id = $4', [JSON.stringify(analysisResults.competitors), analysisResults.summary, 'completed', analysisId]);
            await this.updateAnalysisStatus(analysisId, 'completed');
            await this.updateProgress(analysisId, 100);
        }
        catch (error) {
            console.error('Analysis processing error:', error);
            await this.updateAnalysisStatus(analysisId, 'failed');
        }
    }
    static async updateProgress(analysisId, progress) {
        await database_1.redisClient.set(`analysis:${analysisId}:progress`, progress.toString());
    }
    static async updateAnalysisStatus(analysisId, status) {
        await database_1.redisClient.set(`analysis:${analysisId}:status`, status);
    }
    static async getUserAnalyses(userId) {
        try {
            const result = await database_1.pool.query('SELECT id, competitor_urls, status, created_at, report_url FROM analyses WHERE user_id = $1 ORDER BY created_at DESC', [userId]);
            return result.rows.map(row => ({
                id: row.id,
                userId,
                competitorUrls: row.competitor_urls,
                status: row.status,
                createdAt: row.created_at,
                reportUrl: row.report_url
            }));
        }
        catch (error) {
            console.error('Error getting user analyses:', error);
            throw new Error('Failed to get user analyses');
        }
    }
}
exports.AnalysisOrchestrator = AnalysisOrchestrator;
//# sourceMappingURL=analysisOrchestrator.js.map