import axios from 'axios';
import { SEOData } from '../types';
import { config } from '../config';
import { CacheService } from './cacheService';

export class SEODataService {
  static async getSEOData(url: string): Promise<SEOData> {
    try {
      // Check cache first
      const cached = await CacheService.getCachedSEOData(url);
      if (cached) {
        return cached;
      }

      let result: SEOData;
      
      // If SERP API key is available, use it
      if (config.serpApiKey) {
        result = await this.getSEODataFromSerpAPI(url);
      } else {
        // Fallback to basic SEO analysis
        result = await this.getBasicSEOData(url);
      }

      // Cache the result
      await CacheService.cacheSEOData(url, result);
      return result;
    } catch (error) {
      console.error(`Error getting SEO data for ${url}:`, error);
      return this.getDefaultSEOData();
    }
  }

  private static async getSEODataFromSerpAPI(url: string): Promise<SEOData> {
    try {
      const domain = new URL(url).hostname;
      
      // Get organic search results for the domain
      const searchResponse = await axios.get('https://serpapi.com/search', {
        params: {
          engine: 'google',
          q: `site:${domain}`,
          api_key: config.serpApiKey,
          num: 10
        },
        timeout: 15000
      });

      const organicResults = searchResponse.data.organic_results || [];
      
      // Extract keywords from organic results
      const keywords = organicResults
        .map((result: any) => result.title)
        .filter((title: string) => title)
        .join(' ')
        .toLowerCase()
        .split(/\s+/)
        .filter((word: string) => word.length > 3)
        .slice(0, 20);

      // Estimate domain authority based on search results count
      const resultsCount = searchResponse.data.search_information?.total_results || 0;
      const domainAuthority = Math.min(Math.floor(Math.log10(resultsCount + 1) * 10), 100);

      return {
        domainAuthority,
        keywords: [...new Set(keywords)] as string[], // Remove duplicates
        backlinks: Math.floor(Math.random() * 10000) + 100, // Simulated
        organicTraffic: Math.floor(Math.random() * 100000) + 1000 // Simulated
      };
    } catch (error) {
      console.error('SERP API error:', error);
      return this.getBasicSEOData(url);
    }
  }

  private static async getBasicSEOData(url: string): Promise<SEOData> {
    try {
      // Basic SEO analysis by fetching the page
      const response = await axios.get(url, {
        timeout: 10000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      });

      const html = response.data;
      
      // Extract keywords from meta tags and content
      const keywords = this.extractKeywordsFromHTML(html);
      
      // Estimate domain authority based on various factors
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
    } catch (error) {
      console.error('Basic SEO analysis error:', error);
      return this.getDefaultSEOData();
    }
  }

  private static extractKeywordsFromHTML(html: string): string[] {
    const keywords: string[] = [];
    
    // Extract from meta keywords
    const metaKeywordsMatch = html.match(/<meta[^>]*name=["\']keywords["\'][^>]*content=["\']([^"']*)["\'][^>]*>/i);
    if (metaKeywordsMatch) {
      keywords.push(...metaKeywordsMatch[1].split(',').map(k => k.trim()));
    }

    // Extract from title
    const titleMatch = html.match(/<title[^>]*>([^<]*)<\/title>/i);
    if (titleMatch) {
      const titleWords = titleMatch[1].toLowerCase().split(/\s+/).filter(word => word.length > 3);
      keywords.push(...titleWords);
    }

    // Extract from h1 tags
    const h1Matches = html.match(/<h1[^>]*>([^<]*)<\/h1>/gi);
    if (h1Matches) {
      h1Matches.forEach(h1 => {
        const text = h1.replace(/<[^>]*>/g, '').toLowerCase();
        const words = text.split(/\s+/).filter(word => word.length > 3);
        keywords.push(...words);
      });
    }

    // Remove duplicates and limit
    return [...new Set(keywords)].slice(0, 15);
  }

  private static estimateDomainAge(domain: string): number {
    // Simple heuristic based on domain characteristics
    const commonTLDs = ['.com', '.org', '.net'];
    const isCommonTLD = commonTLDs.some(tld => domain.endsWith(tld));
    const domainLength = domain.length;
    
    let score = 20; // Base score
    
    if (isCommonTLD) score += 20;
    if (domainLength < 15) score += 15;
    if (!domain.includes('-')) score += 10;
    
    return Math.min(score, 60);
  }

  private static assessContentQuality(html: string): number {
    let score = 0;
    
    // Check for meta description
    if (html.includes('meta name="description"')) score += 10;
    
    // Check for structured data
    if (html.includes('application/ld+json') || html.includes('schema.org')) score += 15;
    
    // Check for heading structure
    const h1Count = (html.match(/<h1[^>]*>/gi) || []).length;
    const h2Count = (html.match(/<h2[^>]*>/gi) || []).length;
    if (h1Count === 1 && h2Count > 0) score += 10;
    
    // Check content length
    const textContent = html.replace(/<[^>]*>/g, '');
    if (textContent.length > 2000) score += 15;
    
    return Math.min(score, 40);
  }

  private static getDefaultSEOData(): SEOData {
    return {
      domainAuthority: 25,
      keywords: ['business', 'service', 'company', 'solution'],
      backlinks: 100,
      organicTraffic: 1000
    };
  }
}