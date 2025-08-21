import { SEOData } from '../types';
export declare class SEODataService {
    static getSEOData(url: string): Promise<SEOData>;
    private static getSEODataFromSerpAPI;
    private static getBasicSEOData;
    private static extractKeywordsFromHTML;
    private static estimateDomainAge;
    private static assessContentQuality;
    private static getDefaultSEOData;
}
//# sourceMappingURL=seoDataService.d.ts.map