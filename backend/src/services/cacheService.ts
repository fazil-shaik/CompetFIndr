import { redisClient } from '../config/database';

export class CacheService {
  private static DEFAULT_TTL = 3600; // 1 hour

  static async get<T>(key: string): Promise<T | null> {
    try {
      if (!redisClient.isOpen) {
        return null;
      }
      const cached = await redisClient.get(key);
      return cached ? JSON.parse(cached) : null;
    } catch (error) {
      console.error('Cache get error:', error);
      return null;
    }
  }

  static async set(key: string, value: any, ttl: number = this.DEFAULT_TTL): Promise<void> {
    try {
      if (!redisClient.isOpen) {
        return;
      }
      await redisClient.setEx(key, ttl, JSON.stringify(value));
    } catch (error) {
      console.error('Cache set error:', error);
    }
  }

  static async del(key: string): Promise<void> {
    try {
      await redisClient.del(key);
    } catch (error) {
      console.error('Cache delete error:', error);
    }
  }

  static async exists(key: string): Promise<boolean> {
    try {
      const result = await redisClient.exists(key);
      return result === 1;
    } catch (error) {
      console.error('Cache exists error:', error);
      return false;
    }
  }

  // Cache keys for different data types
  static keys = {
    seoData: (url: string) => `seo:${Buffer.from(url).toString('base64')}`,
    reviewData: (url: string) => `reviews:${Buffer.from(url).toString('base64')}`,
    scrapedData: (url: string) => `scraped:${Buffer.from(url).toString('base64')}`,
    analysisResult: (analysisId: string) => `analysis:${analysisId}`,
    userAnalyses: (userId: string) => `user_analyses:${userId}`
  };

  // Cache SEO data for 24 hours
  static async cacheSEOData(url: string, data: any): Promise<void> {
    await this.set(this.keys.seoData(url), data, 86400);
  }

  static async getCachedSEOData(url: string): Promise<any> {
    return this.get(this.keys.seoData(url));
  }

  // Cache review data for 12 hours
  static async cacheReviewData(url: string, data: any): Promise<void> {
    await this.set(this.keys.reviewData(url), data, 43200);
  }

  static async getCachedReviewData(url: string): Promise<any> {
    return this.get(this.keys.reviewData(url));
  }

  // Cache scraped data for 6 hours
  static async cacheScrapedData(url: string, data: any): Promise<void> {
    await this.set(this.keys.scrapedData(url), data, 21600);
  }

  static async getCachedScrapedData(url: string): Promise<any> {
    return this.get(this.keys.scrapedData(url));
  }

  // Cache analysis results for 7 days
  static async cacheAnalysisResult(analysisId: string, data: any): Promise<void> {
    await this.set(this.keys.analysisResult(analysisId), data, 604800);
  }

  static async getCachedAnalysisResult(analysisId: string): Promise<any> {
    return this.get(this.keys.analysisResult(analysisId));
  }

  // Invalidate user analyses cache
  static async invalidateUserAnalysesCache(userId: string): Promise<void> {
    await this.del(this.keys.userAnalyses(userId));
  }
}