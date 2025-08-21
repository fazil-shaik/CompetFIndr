export declare class CacheService {
    private static DEFAULT_TTL;
    static get<T>(key: string): Promise<T | null>;
    static set(key: string, value: any, ttl?: number): Promise<void>;
    static del(key: string): Promise<void>;
    static exists(key: string): Promise<boolean>;
    static keys: {
        seoData: (url: string) => string;
        reviewData: (url: string) => string;
        scrapedData: (url: string) => string;
        analysisResult: (analysisId: string) => string;
        userAnalyses: (userId: string) => string;
    };
    static cacheSEOData(url: string, data: any): Promise<void>;
    static getCachedSEOData(url: string): Promise<any>;
    static cacheReviewData(url: string, data: any): Promise<void>;
    static getCachedReviewData(url: string): Promise<any>;
    static cacheScrapedData(url: string, data: any): Promise<void>;
    static getCachedScrapedData(url: string): Promise<any>;
    static cacheAnalysisResult(analysisId: string, data: any): Promise<void>;
    static getCachedAnalysisResult(analysisId: string): Promise<any>;
    static invalidateUserAnalysesCache(userId: string): Promise<void>;
}
//# sourceMappingURL=cacheService.d.ts.map