"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CompetitorDiscoveryService = void 0;
const serpApiService_1 = require("./serpApiService");
const urlValidationService_1 = require("./urlValidationService");
class CompetitorDiscoveryService {
    static async discoverCompetitors(request) {
        try {
            const competitors = new Map();
            const industryCompetitors = await this.searchByIndustry(request.industry, request.location);
            industryCompetitors.forEach(comp => competitors.set(comp.domain, comp));
            for (const keyword of request.keywords.slice(0, 5)) {
                const keywordCompetitors = await this.searchByKeyword(keyword, request.location);
                keywordCompetitors.forEach(comp => {
                    const existing = competitors.get(comp.domain);
                    if (existing) {
                        existing.relevanceScore += 10;
                    }
                    else {
                        competitors.set(comp.domain, comp);
                    }
                });
            }
            if (request.excludeDomains) {
                request.excludeDomains.forEach(domain => competitors.delete(domain));
            }
            const results = Array.from(competitors.values())
                .sort((a, b) => b.relevanceScore - a.relevanceScore)
                .slice(0, 20);
            return results;
        }
        catch (error) {
            console.error('Error discovering competitors:', error);
            throw new Error('Failed to discover competitors');
        }
    }
    static async searchByIndustry(industry, location) {
        try {
            const searchQueries = [
                `"${industry}" companies`,
                `best ${industry} services`,
                `top ${industry} providers`,
                `${industry} solutions`
            ];
            const competitors = [];
            for (const query of searchQueries) {
                const domains = await serpApiService_1.SerpApiService.searchCompetitors(query, location);
                for (const domain of domains) {
                    try {
                        const url = `https://${domain}`;
                        const isValid = await urlValidationService_1.URLValidationService.isValidUrl(url);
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
                    }
                    catch (error) {
                        console.error(`Error processing domain ${domain}:`, error);
                    }
                }
            }
            return competitors;
        }
        catch (error) {
            console.error('Error searching by industry:', error);
            return [];
        }
    }
    static async searchByKeyword(keyword, location) {
        try {
            const domains = await serpApiService_1.SerpApiService.searchCompetitors(keyword, location);
            const competitors = [];
            for (const domain of domains) {
                try {
                    const url = `https://${domain}`;
                    const isValid = await urlValidationService_1.URLValidationService.isValidUrl(url);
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
                }
                catch (error) {
                    console.error(`Error processing domain ${domain}:`, error);
                }
            }
            return competitors;
        }
        catch (error) {
            console.error('Error searching by keyword:', error);
            return [];
        }
    }
    static formatCompanyName(domain) {
        let name = domain
            .replace(/^www\./, '')
            .replace(/\.(com|org|net|io|co|app)$/, '')
            .replace(/[-_]/g, ' ');
        return name
            .split(' ')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    }
    static async getCompetitorInsights(domain) {
        try {
            const competitorData = await serpApiService_1.SerpApiService.getCompetitorAnalysis(domain);
            const insights = {
                strengths: [],
                weaknesses: [],
                opportunities: [],
                threats: []
            };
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
            if (competitorData.domainAuthority < 30) {
                insights.weaknesses.push('Low domain authority');
            }
            if (competitorData.backlinks < 1000) {
                insights.weaknesses.push('Limited backlink profile');
            }
            if (competitorData.organicTraffic < 10000) {
                insights.weaknesses.push('Low organic traffic');
            }
            const lowCompetitionKeywords = competitorData.keywords
                .filter(k => k.competition === 'LOW' && k.searchVolume > 1000)
                .length;
            if (lowCompetitionKeywords > 10) {
                insights.opportunities.push('Multiple low-competition, high-volume keywords available');
            }
            if (competitorData.topPages.length < 5) {
                insights.opportunities.push('Limited content strategy - opportunity for content marketing');
            }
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
        }
        catch (error) {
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
exports.CompetitorDiscoveryService = CompetitorDiscoveryService;
//# sourceMappingURL=competitorDiscoveryService.js.map