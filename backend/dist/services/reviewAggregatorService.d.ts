import { ReviewData } from '../types';
export declare class ReviewAggregatorService {
    static getReviews(url: string): Promise<ReviewData>;
    private static getGoogleReviews;
    private static getTrustpilotReviews;
    private static extractThemesFromTrustpilot;
    private static getSimulatedReviewData;
    private static isWellKnownDomain;
    private static generateCommonThemes;
    private static ratingsToSentiment;
    private static ratingsToSentimentScore;
    private static calculateOverallSentiment;
}
//# sourceMappingURL=reviewAggregatorService.d.ts.map