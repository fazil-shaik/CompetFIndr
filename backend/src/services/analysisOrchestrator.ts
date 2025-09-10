import { v4 as uuidv4 } from 'uuid';
import { pool, redisClient } from '../config/database';
import { AnalysisHistory, AnalysisResponse } from '../types';
import { URLValidationService } from './urlValidationService';
import { WebScrapingService } from './webScrapingService';
import { SEODataService } from './seoDataService';
import { ReviewAggregatorService } from './reviewAggregatorService';
import { AIAnalysisService } from './aiAnalysisService';
import { SerpApiService } from './serpApiService';
import { CompetitorDiscoveryService } from './competitorDiscoveryService';
import { SocialMediaIntelligenceService } from './socialMediaIntelligenceService';

export class AnalysisOrchestrator {
  static async startAnalysis(urls: string[], userId: string): Promise<AnalysisResponse> {
    const analysisId = uuidv4();
    
    try {
      // Store initial analysis record
      await pool.query(
        'INSERT INTO analyses (id, user_id, competitor_urls, status) VALUES ($1, $2, $3, $4)',
        [analysisId, userId, urls, 'processing']
      );

      // Set initial progress in Redis
      await redisClient.set(`analysis:${analysisId}:progress`, '0');
      await redisClient.set(`analysis:${analysisId}:status`, 'processing');

      // Start background processing
      this.processAnalysis(analysisId, urls, userId).catch(error => {
        console.error('Analysis processing error:', error);
        this.updateAnalysisStatus(analysisId, 'failed');
      });

      return {
        analysisId,
        status: 'started'
      };
    } catch (error) {
      console.error('Error starting analysis:', error);
      throw new Error('Failed to start analysis');
    }
  }

  static async getAnalysisStatus(analysisId: string): Promise<AnalysisResponse> {
    try {
      const status = await redisClient.get(`analysis:${analysisId}:status`);
      const progress = await redisClient.get(`analysis:${analysisId}:progress`);

      if (status === 'completed') {
        const result = await pool.query(
          'SELECT competitors, summary FROM analyses WHERE id = $1',
          [analysisId]
        );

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
        status: (status as any) || 'processing',
        progress: parseInt(progress || '0')
      };
    } catch (error) {
      console.error('Error getting analysis status:', error);
      return {
        analysisId,
        status: 'failed'
      };
    }
  }

  private static async processAnalysis(analysisId: string, urls: string[], userId: string) {
    try {
      // Step 1: Validate URLs (10% progress)
      await this.updateProgress(analysisId, 10);
      const validationResults = await URLValidationService.validateUrls(urls);
      const validUrls = URLValidationService.filterValidUrls(validationResults);

      if (validUrls.length === 0) {
        throw new Error('No valid URLs provided');
      }

      // Step 2: Collect data from all sources (70% progress)
      const competitors = [];
      const progressPerUrl = 60 / validUrls.length;

      for (let i = 0; i < validUrls.length; i++) {
        const url = validUrls[i];
        const domain = new URL(url).hostname;
        const companyName = new URL(url).hostname.replace('www.', '').split('.')[0];
        
        // Scrape website data
        const scrapedData = await WebScrapingService.scrapeWebsite(url);
        
        // Get enhanced SEO data using SERP API
        const seoData = await SEODataService.getSEOData(url);
        
        // Get review data
        const reviewData = await ReviewAggregatorService.getReviews(url);
        
        // Get social media intelligence
        let socialMediaAnalysis;
        try {
          socialMediaAnalysis = await SocialMediaIntelligenceService.analyzeSocialMediaPresence(
            scrapedData.title || companyName,
            domain
          );
        } catch (error) {
          console.error(`Error getting social media analysis for ${domain}:`, error);
          socialMediaAnalysis = undefined;
        }
        
        // Get competitor insights using SERP API
        let competitorInsights;
        try {
          competitorInsights = await CompetitorDiscoveryService.getCompetitorInsights(domain);
        } catch (error) {
          console.error(`Error getting insights for ${domain}:`, error);
          competitorInsights = {
            strengths: [],
            weaknesses: [],
            opportunities: [],
            threats: []
          };
        }

        competitors.push({
          id: uuidv4(),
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

      // Step 3: AI Analysis (20% progress)
      await this.updateProgress(analysisId, 80);
      const analysisResults = await AIAnalysisService.analyzeCompetitors(competitors);

      // Step 4: Save results (10% progress)
      await this.updateProgress(analysisId, 90);
      await pool.query(
        'UPDATE analyses SET competitors = $1, summary = $2, status = $3 WHERE id = $4',
        [JSON.stringify(analysisResults.competitors), analysisResults.summary, 'completed', analysisId]
      );

      await this.updateAnalysisStatus(analysisId, 'completed');
      await this.updateProgress(analysisId, 100);

    } catch (error) {
      console.error('Analysis processing error:', error);
      await this.updateAnalysisStatus(analysisId, 'failed');
    }
  }

  private static async updateProgress(analysisId: string, progress: number) {
    await redisClient.set(`analysis:${analysisId}:progress`, progress.toString());
  }

  private static async updateAnalysisStatus(analysisId: string, status: string) {
    await redisClient.set(`analysis:${analysisId}:status`, status);
  }

  static async getUserAnalyses(userId: string): Promise<AnalysisHistory[]> {
    try {
      const result = await pool.query(
        'SELECT id, competitor_urls, status, created_at, report_url FROM analyses WHERE user_id = $1 ORDER BY created_at DESC',
        [userId]
      );

      return result.rows.map(row => ({
        id: row.id,
        userId,
        competitorUrls: row.competitor_urls,
        status: row.status,
        createdAt: row.created_at,
        reportUrl: row.report_url
      }));
    } catch (error) {
      console.error('Error getting user analyses:', error);
      throw new Error('Failed to get user analyses');
    }
  }
}