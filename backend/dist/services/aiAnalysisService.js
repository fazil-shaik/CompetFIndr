"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AIAnalysisService = void 0;
const openai_1 = __importDefault(require("openai"));
const config_1 = require("../config");
const openai = new openai_1.default({
    apiKey: config_1.config.openaiApiKey || 'dummy-key-for-development'
});
class AIAnalysisService {
    static async analyzeCompetitors(competitorData) {
        try {
            const analyzedCompetitors = [];
            for (const competitor of competitorData) {
                const analysis = await this.analyzeIndividualCompetitor(competitor);
                analyzedCompetitors.push(analysis);
            }
            const summary = await this.generateOverallSummary(analyzedCompetitors);
            return {
                competitors: analyzedCompetitors,
                summary
            };
        }
        catch (error) {
            console.error('AI Analysis error:', error);
            return this.fallbackAnalysis(competitorData);
        }
    }
    static async analyzeIndividualCompetitor(competitor) {
        try {
            const prompt = this.createAnalysisPrompt(competitor);
            if (config_1.config.openaiApiKey && config_1.config.openaiApiKey !== 'dummy-key-for-development') {
                const response = await openai.chat.completions.create({
                    model: 'gpt-4',
                    messages: [
                        {
                            role: 'system',
                            content: 'You are an expert business analyst specializing in competitive intelligence. Analyze the provided competitor data and return structured insights in JSON format.'
                        },
                        {
                            role: 'user',
                            content: prompt
                        }
                    ],
                    temperature: 0.7,
                    max_tokens: 2000
                });
                const aiResponse = response.choices[0]?.message?.content;
                if (aiResponse) {
                    const parsedAnalysis = this.parseAIResponse(aiResponse);
                    return {
                        ...competitor,
                        strengths: parsedAnalysis.strengths,
                        weaknesses: parsedAnalysis.weaknesses,
                        opportunities: parsedAnalysis.opportunities
                    };
                }
            }
            return this.ruleBasedAnalysis(competitor);
        }
        catch (error) {
            console.error('Individual competitor analysis error:', error);
            return this.ruleBasedAnalysis(competitor);
        }
    }
    static createAnalysisPrompt(competitor) {
        return `
Analyze this competitor and provide structured insights:

Company: ${competitor.companyName}
Website: ${competitor.url}

Website Content:
- Title: ${competitor.scrapedData.title}
- Description: ${competitor.scrapedData.description}
- Services: ${competitor.scrapedData.services?.join(', ') || 'Not specified'}
- Value Propositions: ${competitor.scrapedData.valuePropositions?.join(', ') || 'Not specified'}
- Pricing Info: ${competitor.scrapedData.pricing?.join(', ') || 'Not specified'}

SEO Metrics:
- Domain Authority: ${competitor.seoMetrics.domainAuthority}
- Keywords: ${competitor.seoMetrics.keywords.join(', ')}
- Backlinks: ${competitor.seoMetrics.backlinks}
- Organic Traffic: ${competitor.seoMetrics.organicTraffic}

Review Summary:
- Average Rating: ${competitor.reviewSummary.averageRating}/5
- Total Reviews: ${competitor.reviewSummary.totalReviews}
- Sentiment: ${competitor.reviewSummary.sentiment}
- Common Themes: ${competitor.reviewSummary.commonTopics?.map(t => t.topic).join(', ') || 'Not available'}

Please provide analysis in this JSON format:
{
  "strengths": [
    {
      "category": "SEO/Marketing/Product/Customer Service",
      "description": "Specific strength description",
      "confidence": 0.8,
      "sources": ["website", "seo", "reviews"]
    }
  ],
  "weaknesses": [
    {
      "category": "SEO/Marketing/Product/Customer Service", 
      "description": "Specific weakness description",
      "confidence": 0.7,
      "sources": ["website", "seo", "reviews"]
    }
  ],
  "opportunities": [
    {
      "category": "Market/Product/SEO/Customer Experience",
      "description": "Specific opportunity for competitors to exploit",
      "confidence": 0.9,
      "sources": ["website", "seo", "reviews"]
    }
  ]
}

Focus on actionable insights that would help a competitor understand how to compete effectively.
`;
    }
    static parseAIResponse(response) {
        try {
            const jsonMatch = response.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                const parsed = JSON.parse(jsonMatch[0]);
                return {
                    strengths: parsed.strengths || [],
                    weaknesses: parsed.weaknesses || [],
                    opportunities: parsed.opportunities || []
                };
            }
        }
        catch (error) {
            console.error('Error parsing AI response:', error);
        }
        return {
            strengths: [],
            weaknesses: [],
            opportunities: []
        };
    }
    static ruleBasedAnalysis(competitor) {
        const strengths = [];
        const weaknesses = [];
        const opportunities = [];
        if (competitor.seoMetrics.domainAuthority > 60) {
            strengths.push({
                type: 'strength',
                title: 'Strong SEO Performance',
                description: `Strong domain authority (${competitor.seoMetrics.domainAuthority}) indicates established online presence`,
                impact: 'high',
                category: 'SEO',
                confidence: 0.8
            });
        }
        else if (competitor.seoMetrics.domainAuthority < 30) {
            weaknesses.push({
                type: 'weakness',
                title: 'Poor SEO Performance',
                description: `Low domain authority (${competitor.seoMetrics.domainAuthority}) suggests limited SEO optimization`,
                impact: 'medium',
                category: 'SEO',
                confidence: 0.7
            });
            opportunities.push({
                type: 'opportunity',
                title: 'SEO Opportunity',
                description: 'Opportunity to outrank with better SEO strategy and content marketing',
                impact: 'high',
                category: 'SEO',
                confidence: 0.8
            });
        }
        if (competitor.reviewSummary.averageRating > 4.0) {
            strengths.push({
                type: 'strength',
                title: 'Excellent Customer Satisfaction',
                description: `Excellent customer satisfaction with ${competitor.reviewSummary.averageRating}/5 rating`,
                impact: 'high',
                category: 'Customer Service',
                confidence: 0.9
            });
        }
        else if (competitor.reviewSummary.averageRating < 3.0) {
            weaknesses.push({
                type: 'weakness',
                title: 'Poor Customer Satisfaction',
                description: `Poor customer satisfaction with ${competitor.reviewSummary.averageRating}/5 rating`,
                impact: 'high',
                category: 'Customer Service',
                confidence: 0.8
            });
            opportunities.push({
                type: 'opportunity',
                title: 'Customer Experience Gap',
                description: 'Opportunity to capture dissatisfied customers with superior service',
                impact: 'high',
                category: 'Customer Experience',
                confidence: 0.9
            });
        }
        if (!competitor.scrapedData.valuePropositions || competitor.scrapedData.valuePropositions.length === 0) {
            weaknesses.push({
                type: 'weakness',
                title: 'Unclear Value Proposition',
                description: 'Unclear value proposition and messaging on website',
                impact: 'medium',
                category: 'Marketing',
                confidence: 0.7
            });
            opportunities.push({
                type: 'opportunity',
                title: 'Messaging Opportunity',
                description: 'Opportunity to differentiate with clearer value proposition',
                impact: 'medium',
                category: 'Marketing',
                confidence: 0.8
            });
        }
        if (!competitor.scrapedData.pricing || competitor.scrapedData.pricing.length === 0) {
            weaknesses.push({
                type: 'weakness',
                title: 'Pricing Transparency',
                description: 'Lack of transparent pricing information may deter potential customers',
                impact: 'medium',
                category: 'Product',
                confidence: 0.6
            });
            opportunities.push({
                type: 'opportunity',
                title: 'Pricing Strategy',
                description: 'Opportunity to gain trust with transparent pricing strategy',
                impact: 'medium',
                category: 'Market',
                confidence: 0.7
            });
        }
        if (strengths.length === 0) {
            strengths.push({
                type: 'strength',
                title: 'Market Presence',
                description: 'Established presence in the market with active website',
                impact: 'low',
                category: 'Market',
                confidence: 0.5
            });
        }
        return {
            ...competitor,
            strengths,
            weaknesses,
            opportunities
        };
    }
    static async generateOverallSummary(competitors) {
        try {
            if (config_1.config.openaiApiKey && config_1.config.openaiApiKey !== 'dummy-key-for-development') {
                const competitorSummaries = competitors.map(comp => ({
                    name: comp.companyName,
                    url: comp.url,
                    strengthsCount: comp.strengths?.length || 0,
                    weaknessesCount: comp.weaknesses?.length || 0,
                    opportunitiesCount: comp.opportunities?.length || 0,
                    rating: comp.reviewSummary.averageRating,
                    domainAuthority: comp.seoMetrics.domainAuthority
                }));
                const prompt = `
Based on the analysis of ${competitors.length} competitors, provide a strategic summary:

Competitors analyzed:
${competitorSummaries.map(comp => `- ${comp.name} (${comp.url}): DA ${comp.domainAuthority}, Rating ${comp.rating}/5, ${comp.strengthsCount} strengths, ${comp.weaknessesCount} weaknesses`).join('\n')}

Provide a 3-4 sentence executive summary highlighting:
1. Overall competitive landscape assessment
2. Key market opportunities identified
3. Strategic recommendations for competing effectively

Keep it concise and actionable.
`;
                const response = await openai.chat.completions.create({
                    model: 'gpt-4',
                    messages: [
                        {
                            role: 'system',
                            content: 'You are a strategic business consultant providing executive summaries of competitive analysis.'
                        },
                        {
                            role: 'user',
                            content: prompt
                        }
                    ],
                    temperature: 0.7,
                    max_tokens: 500
                });
                return response.choices[0]?.message?.content || this.generateFallbackSummary(competitors);
            }
            return this.generateFallbackSummary(competitors);
        }
        catch (error) {
            console.error('Summary generation error:', error);
            return this.generateFallbackSummary(competitors);
        }
    }
    static generateFallbackSummary(competitors) {
        const totalOpportunities = competitors.reduce((sum, comp) => sum + (comp.opportunities?.length || 0), 0);
        const avgRating = competitors.reduce((sum, comp) => sum + comp.reviewSummary.averageRating, 0) / competitors.length;
        const avgDomainAuthority = competitors.reduce((sum, comp) => sum + comp.seoMetrics.domainAuthority, 0) / competitors.length;
        return `Analysis of ${competitors.length} competitors reveals a competitive landscape with ${totalOpportunities} identified opportunities. The average competitor rating is ${avgRating.toFixed(1)}/5 with domain authority of ${avgDomainAuthority.toFixed(0)}. Key opportunities exist in SEO optimization, customer experience improvement, and clearer value proposition messaging. Focus on addressing competitor weaknesses while building on their successful strategies.`;
    }
    static fallbackAnalysis(competitorData) {
        const competitors = competitorData.map(comp => this.ruleBasedAnalysis(comp));
        const summary = this.generateFallbackSummary(competitors);
        return {
            competitors,
            summary
        };
    }
}
exports.AIAnalysisService = AIAnalysisService;
//# sourceMappingURL=aiAnalysisService.js.map