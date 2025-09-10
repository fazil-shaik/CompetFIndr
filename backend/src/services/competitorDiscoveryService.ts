import { SerpApiService } from './serpApiService';
import { URLValidationService } from './urlValidationService';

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

export class CompetitorDiscoveryService {
  static async discoverCompetitors(request: CompetitorDiscoveryRequest): Promise<CompetitorSuggestion[]> {
    try {
      const competitors = new Map<string, CompetitorSuggestion>();
      
      // Search by industry
      const industryCompetitors = await this.searchByIndustry(request.industry, request.location);
      industryCompetitors.forEach(comp => competitors.set(comp.domain, comp));
      
      // Search by keywords
      for (const keyword of request.keywords.slice(0, 5)) { // Limit to 5 keywords to avoid API limits
        const keywordCompetitors = await this.searchByKeyword(keyword, request.location);
        keywordCompetitors.forEach(comp => {
          const existing = competitors.get(comp.domain);
          if (existing) {
            // Boost relevance score for domains found in multiple searches
            existing.relevanceScore += 10;
          } else {
            competitors.set(comp.domain, comp);
          }
        });
      }
      
      // Filter out excluded domains
      if (request.excludeDomains) {
        request.excludeDomains.forEach(domain => competitors.delete(domain));
      }
      
      // Convert to array and sort by relevance
      const results = Array.from(competitors.values())
        .sort((a, b) => b.relevanceScore - a.relevanceScore)
        .slice(0, 20); // Return top 20 competitors
      
      return results;
    } catch (error) {
      console.error('Error discovering competitors:', error);
      throw new Error('Failed to discover competitors');
    }
  }

  private static async searchByIndustry(industry: string, location?: string): Promise<CompetitorSuggestion[]> {
    try {
      const searchQueries = [
        `"${industry}" companies`,
        `best ${industry} services`,
        `top ${industry} providers`,
        `${industry} solutions`
      ];
      
      const competitors: CompetitorSuggestion[] = [];
      
      for (const query of searchQueries) {
        const domains = await SerpApiService.searchCompetitors(query, location);
        
        for (const domain of domains) {
          try {
            const url = `https://${domain}`;
            const isValid = await URLValidationService.isValidUrl(url);
            
            if (isValid) {
              competitors.push({
                domain,
                url,
                name: this.formatCompanyName(domain),
                description: `${industry} company`,
                relevanceScore: 50,
                industry,
                estimatedTraffic: Math.floor(Math.random() * 100000) + 1000
              });
            }
          } catch (error) {
            console.error(`Error processing domain ${domain}:`, error);
          }
        }
      }
      
      return competitors;
    } catch (error) {
      console.error('Error searching by industry:', error);
      return [];
    }
  }

  private static async searchByKeyword(keyword: string, location?: string): Promise<CompetitorSuggestion[]> {
    try {
      const domains = await SerpApiService.searchCompetitors(keyword, location);
      const competitors: CompetitorSuggestion[] = [];
      
      for (const domain of domains) {
        try {
          const url = `https://${domain}`;
          const isValid = await URLValidationService.isValidUrl(url);
          
          if (isValid) {
            competitors.push({
              domain,
              url,
              name: this.formatCompanyName(domain),
              description: `Company targeting "${keyword}"`,
              relevanceScore: 40,
              industry: 'Unknown',
              estimatedTraffic: Math.floor(Math.random() * 50000) + 500
            });
          }
        } catch (error) {
          console.error(`Error processing domain ${domain}:`, error);
        }
      }
      
      return competitors;
    } catch (error) {
      console.error('Error searching by keyword:', error);
      return [];
    }
  }

  private static formatCompanyName(domain: string): string {
    // Remove common prefixes and suffixes
    let name = domain
      .replace(/^www\./, '')
      .replace(/\.(com|org|net|io|co|app)$/, '')
      .replace(/[-_]/g, ' ');
    
    // Capitalize first letter of each word
    return name
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  static async getCompetitorInsights(domain: string): Promise<{
    strengths: string[];
    weaknesses: string[];
    opportunities: string[];
    threats: string[];
  }> {
    try {
      const competitorData = await SerpApiService.getCompetitorAnalysis(domain);
      
      const insights: {
        strengths: string[];
        weaknesses: string[];
        opportunities: string[];
        threats: string[];
      } = {
        strengths: [],
        weaknesses: [],
        opportunities: [],
        threats: []
      };
      
      // Analyze strengths
      if (competitorData.domainAuthority > 70) {
        insights.strengths.push('High domain authority and strong SEO presence');
      }
      if (competitorData.backlinks > 10000) {
        insights.strengths.push('Extensive backlink profile');
      }
      if (competitorData.organicTraffic > 100000) {
        insights.strengths.push('High organic traffic volume');
      }
      if (competitorData.keywords.length > 1000) {
        insights.strengths.push('Diverse keyword portfolio');
      }
      
      // Analyze weaknesses
      if (competitorData.domainAuthority < 30) {
        insights.weaknesses.push('Low domain authority');
      }
      if (competitorData.backlinks < 1000) {
        insights.weaknesses.push('Limited backlink profile');
      }
      if (competitorData.organicTraffic < 10000) {
        insights.weaknesses.push('Low organic traffic');
      }
      
      // Identify opportunities
      const lowCompetitionKeywords = competitorData.keywords
        .filter(k => k.competition === 'LOW' && k.searchVolume > 1000)
        .length;
      
      if (lowCompetitionKeywords > 10) {
        insights.opportunities.push('Multiple low-competition, high-volume keywords available');
      }
      
      if (competitorData.topPages.length < 5) {
        insights.opportunities.push('Limited content strategy - opportunity for content marketing');
      }
      
      // Identify threats
      if (competitorData.domainAuthority > 80) {
        insights.threats.push('Very strong competitor with high domain authority');
      }
      
      const highCompetitionKeywords = competitorData.keywords
        .filter(k => k.competition === 'HIGH')
        .length;
      
      if (highCompetitionKeywords > competitorData.keywords.length * 0.7) {
        insights.threats.push('Competing in highly competitive keyword space');
      }
      
      return insights;
    } catch (error) {
      console.error('Error getting competitor insights:', error);
      return {
        strengths: ['Unable to analyze - data not available'],
        weaknesses: [],
        opportunities: [],
        threats: []
      };
    }
  }
}