import { CompetitorAnalysis, ScrapedData, SEOData, ReviewData } from '../types';
interface CompetitorDataForAnalysis {
    id: string;
    url: string;
    companyName: string;
    scrapedData: ScrapedData;
    seoMetrics: SEOData;
    reviewSummary: ReviewData;
    lastAnalyzed: Date;
}
interface AnalysisResult {
    competitors: CompetitorAnalysis[];
    summary: string;
}
export declare class AIAnalysisService {
    static analyzeCompetitors(competitorData: CompetitorDataForAnalysis[]): Promise<AnalysisResult>;
    private static analyzeIndividualCompetitor;
    private static createAnalysisPrompt;
    private static parseAIResponse;
    private static ruleBasedAnalysis;
    private static generateOverallSummary;
    private static generateFallbackSummary;
    private static fallbackAnalysis;
}
export {};
//# sourceMappingURL=aiAnalysisService.d.ts.map