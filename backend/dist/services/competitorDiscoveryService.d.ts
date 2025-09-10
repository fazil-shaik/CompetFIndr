export interface CompetitorSuggestion {
    domain: string;
    url: string;
    name: string;
    description: string;
    relevanceScore: number;
    industry: string;
    estimatedTraffic: number;
}
export interface CompetitorDiscoveryRequest {
    industry: string;
    keywords: string[];
    location?: string;
    excludeDomains?: string[];
}
export declare class CompetitorDiscoveryService {
    static discoverCompetitors(request: CompetitorDiscoveryRequest): Promise<CompetitorSuggestion[]>;
    private static searchByIndustry;
    private static searchByKeyword;
    private static formatCompanyName;
    static getCompetitorInsights(domain: string): Promise<{
        strengths: string[];
        weaknesses: string[];
        opportunities: string[];
        threats: string[];
    }>;
}
//# sourceMappingURL=competitorDiscoveryService.d.ts.map