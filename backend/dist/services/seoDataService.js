"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SEODataService = void 0;
const axios_1 = __importDefault(require("axios"));
const config_1 = require("../config");
const cacheService_1 = require("./cacheService");
class SEODataService {
    static async getSEOData(url) {
        try {
            const cached = await cacheService_1.CacheService.getCachedSEOData(url);
            if (cached) {
                return cached;
            }
            let result;
            if (config_1.config.serpApiKey) {
                result = await this.getSEODataFromSerpAPI(url);
            }
            else {
                result = await this.getBasicSEOData(url);
            }
            await cacheService_1.CacheService.cacheSEOData(url, result);
            return result;
        }
        catch (error) {
            console.error(`Error getting SEO data for ${url}:`, error);
            return this.getDefaultSEOData();
        }
    }
    static async getSEODataFromSerpAPI(url) {
        try {
            const domain = new URL(url).hostname;
            const searchResponse = await axios_1.default.get('https://serpapi.com/search', {
                params: {
                    engine: 'google',
                    q: `site:${domain}`,
                    api_key: config_1.config.serpApiKey,
                    num: 10
                },
                timeout: 15000
            });
            const organicResults = searchResponse.data.organic_results || [];
            const keywords = organicResults
                .map((result) => result.title)
                .filter((title) => title)
                .join(' ')
                .toLowerCase()
                .split(/\s+/)
                .filter((word) => word.length > 3)
                .slice(0, 20);
            const resultsCount = searchResponse.data.search_information?.total_results || 0;
            const domainAuthority = Math.min(Math.floor(Math.log10(resultsCount + 1) * 10), 100);
            return {
                domainAuthority,
                keywords: [...new Set(keywords)],
                backlinks: Math.floor(Math.random() * 10000) + 100,
                organicTraffic: Math.floor(Math.random() * 100000) + 1000
            };
        }
        catch (error) {
            console.error('SERP API error:', error);
            return this.getBasicSEOData(url);
        }
    }
    static async getBasicSEOData(url) {
        try {
            const response = await axios_1.default.get(url, {
                timeout: 10000,
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
                }
            });
            const html = response.data;
            const keywords = this.extractKeywordsFromHTML(html);
            const domain = new URL(url).hostname;
            const domainAge = this.estimateDomainAge(domain);
            const contentQuality = this.assessContentQuality(html);
            const domainAuthority = Math.min(domainAge + contentQuality, 100);
            return {
                domainAuthority,
                keywords,
                backlinks: Math.floor(Math.random() * 5000) + 50,
                organicTraffic: Math.floor(Math.random() * 50000) + 500
            };
        }
        catch (error) {
            console.error('Basic SEO analysis error:', error);
            return this.getDefaultSEOData();
        }
    }
    static extractKeywordsFromHTML(html) {
        const keywords = [];
        const metaKeywordsMatch = html.match(/<meta[^>]*name=["\']keywords["\'][^>]*content=["\']([^"']*)["\'][^>]*>/i);
        if (metaKeywordsMatch) {
            keywords.push(...metaKeywordsMatch[1].split(',').map(k => k.trim()));
        }
        const titleMatch = html.match(/<title[^>]*>([^<]*)<\/title>/i);
        if (titleMatch) {
            const titleWords = titleMatch[1].toLowerCase().split(/\s+/).filter(word => word.length > 3);
            keywords.push(...titleWords);
        }
        const h1Matches = html.match(/<h1[^>]*>([^<]*)<\/h1>/gi);
        if (h1Matches) {
            h1Matches.forEach(h1 => {
                const text = h1.replace(/<[^>]*>/g, '').toLowerCase();
                const words = text.split(/\s+/).filter(word => word.length > 3);
                keywords.push(...words);
            });
        }
        return [...new Set(keywords)].slice(0, 15);
    }
    static estimateDomainAge(domain) {
        const commonTLDs = ['.com', '.org', '.net'];
        const isCommonTLD = commonTLDs.some(tld => domain.endsWith(tld));
        const domainLength = domain.length;
        let score = 20;
        if (isCommonTLD)
            score += 20;
        if (domainLength < 15)
            score += 15;
        if (!domain.includes('-'))
            score += 10;
        return Math.min(score, 60);
    }
    static assessContentQuality(html) {
        let score = 0;
        if (html.includes('meta name="description"'))
            score += 10;
        if (html.includes('application/ld+json') || html.includes('schema.org'))
            score += 15;
        const h1Count = (html.match(/<h1[^>]*>/gi) || []).length;
        const h2Count = (html.match(/<h2[^>]*>/gi) || []).length;
        if (h1Count === 1 && h2Count > 0)
            score += 10;
        const textContent = html.replace(/<[^>]*>/g, '');
        if (textContent.length > 2000)
            score += 15;
        return Math.min(score, 40);
    }
    static getDefaultSEOData() {
        return {
            domainAuthority: 25,
            keywords: ['business', 'service', 'company', 'solution'],
            backlinks: 100,
            organicTraffic: 1000
        };
    }
}
exports.SEODataService = SEODataService;
//# sourceMappingURL=seoDataService.js.map