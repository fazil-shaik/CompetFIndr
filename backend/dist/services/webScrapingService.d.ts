import { ScrapedData } from '../types';
export declare class WebScrapingService {
    static scrapeWebsite(url: string): Promise<ScrapedData>;
    static scrapeMultipleWebsites(urls: string[]): Promise<ScrapedData[]>;
}
//# sourceMappingURL=webScrapingService.d.ts.map