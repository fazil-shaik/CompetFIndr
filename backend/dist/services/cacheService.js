"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CacheService = void 0;
const database_1 = require("../config/database");
class CacheService {
    static async get(key) {
        try {
            if (!database_1.redisClient.isOpen) {
                return null;
            }
            const cached = await database_1.redisClient.get(key);
            return cached ? JSON.parse(cached) : null;
        }
        catch (error) {
            console.error('Cache get error:', error);
            return null;
        }
    }
    static async set(key, value, ttl = this.DEFAULT_TTL) {
        try {
            if (!database_1.redisClient.isOpen) {
                return;
            }
            await database_1.redisClient.setEx(key, ttl, JSON.stringify(value));
        }
        catch (error) {
            console.error('Cache set error:', error);
        }
    }
    static async del(key) {
        try {
            await database_1.redisClient.del(key);
        }
        catch (error) {
            console.error('Cache delete error:', error);
        }
    }
    static async exists(key) {
        try {
            const result = await database_1.redisClient.exists(key);
            return result === 1;
        }
        catch (error) {
            console.error('Cache exists error:', error);
            return false;
        }
    }
    static async cacheSEOData(url, data) {
        await this.set(this.keys.seoData(url), data, 86400);
    }
    static async getCachedSEOData(url) {
        return this.get(this.keys.seoData(url));
    }
    static async cacheReviewData(url, data) {
        await this.set(this.keys.reviewData(url), data, 43200);
    }
    static async getCachedReviewData(url) {
        return this.get(this.keys.reviewData(url));
    }
    static async cacheScrapedData(url, data) {
        await this.set(this.keys.scrapedData(url), data, 21600);
    }
    static async getCachedScrapedData(url) {
        return this.get(this.keys.scrapedData(url));
    }
    static async cacheAnalysisResult(analysisId, data) {
        await this.set(this.keys.analysisResult(analysisId), data, 604800);
    }
    static async getCachedAnalysisResult(analysisId) {
        return this.get(this.keys.analysisResult(analysisId));
    }
    static async invalidateUserAnalysesCache(userId) {
        await this.del(this.keys.userAnalyses(userId));
    }
}
exports.CacheService = CacheService;
CacheService.DEFAULT_TTL = 3600;
CacheService.keys = {
    seoData: (url) => `seo:${Buffer.from(url).toString('base64')}`,
    reviewData: (url) => `reviews:${Buffer.from(url).toString('base64')}`,
    scrapedData: (url) => `scraped:${Buffer.from(url).toString('base64')}`,
    analysisResult: (analysisId) => `analysis:${analysisId}`,
    userAnalyses: (userId) => `user_analyses:${userId}`
};
//# sourceMappingURL=cacheService.js.map