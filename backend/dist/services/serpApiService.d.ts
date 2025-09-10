export interface SerpSearchResult {
    title: string;
    link: string;
    snippet: string;
    position: number;
    displayed_link?: string;
}
export interface SerpKeywordData {
    keyword: string;
    searchVolume: number;
    difficulty: number;
    cpc: number;
    competition: string;
}
export interface SerpCompetitorData {
    domain: string;
    organicResults: SerpSearchResult[];
    totalResults: number;
    keywords: SerpKeywordData[];
    backlinks: number;
    domainAuthority: number;
    organicTraffic: number;
    topPages: Array<{
        url: string;
        title: string;
        traffic: number;
        keywords: string[];
    }>;
}
export declare class SerpApiService {
    private static readonly BASE_URL;
    private static readonly TIMEOUT;
    static getCompetitorAnalysis(domain: string): Promise<SerpCompetitorData>;
    private static getOrganicResults;
    private static getKeywordData;
    private static extractKeywordsFromDomain;
    private static getBacklinkData;
    private static getTopPages;
    private static extractKeywordsFromText;
    private static calculateKeywordDifficulty;
    static searchCompetitors(industry: string, location?: string): Promise<string[]>;
}
//# sourceMappingURL=serpApiService.d.ts.map