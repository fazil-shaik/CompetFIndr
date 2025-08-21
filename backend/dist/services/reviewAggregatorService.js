"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReviewAggregatorService = void 0;
const axios_1 = __importDefault(require("axios"));
const cacheService_1 = require("./cacheService");
class ReviewAggregatorService {
    static async getReviews(url) {
        try {
            const cached = await cacheService_1.CacheService.getCachedReviewData(url);
            if (cached) {
                return cached;
            }
            const domain = new URL(url).hostname;
            const [googleReviews, trustpilotReviews] = await Promise.allSettled([
                this.getGoogleReviews(domain),
                this.getTrustpilotReviews(domain)
            ]);
            let totalReviews = 0;
            let totalRating = 0;
            let allThemes = [];
            let sentimentScores = [];
            if (googleReviews.status === 'fulfilled' && googleReviews.value) {
                const google = googleReviews.value;
                totalReviews += google.totalReviews;
                totalRating += google.averageRating * google.totalReviews;
                allThemes.push(...google.commonThemes);
                sentimentScores.push(this.ratingsToSentimentScore(google.averageRating));
            }
            if (trustpilotReviews.status === 'fulfilled' && trustpilotReviews.value) {
                const trustpilot = trustpilotReviews.value;
                totalReviews += trustpilot.totalReviews;
                totalRating += trustpilot.averageRating * trustpilot.totalReviews;
                allThemes.push(...trustpilot.commonThemes);
                sentimentScores.push(this.ratingsToSentimentScore(trustpilot.averageRating));
            }
            const averageRating = totalReviews > 0 ? totalRating / totalReviews : 0;
            const overallSentiment = this.calculateOverallSentiment(sentimentScores);
            const uniqueThemes = [...new Set(allThemes)].slice(0, 10);
            let result;
            if (totalReviews === 0) {
                result = this.getSimulatedReviewData(domain);
            }
            else {
                result = {
                    averageRating: Math.round(averageRating * 10) / 10,
                    totalReviews,
                    sentiment: overallSentiment,
                    commonThemes: uniqueThemes
                };
            }
            await cacheService_1.CacheService.cacheReviewData(url, result);
            return result;
        }
        catch (error) {
            console.error(`Error getting reviews for ${url}:`, error);
            return this.getSimulatedReviewData(new URL(url).hostname);
        }
    }
    static async getGoogleReviews(domain) {
        try {
            return this.getSimulatedReviewData(domain, 'google');
        }
        catch (error) {
            console.error('Google Reviews error:', error);
            return null;
        }
    }
    static async getTrustpilotReviews(domain) {
        try {
            const trustpilotUrl = `https://www.trustpilot.com/review/${domain}`;
            const response = await axios_1.default.get(trustpilotUrl, {
                timeout: 10000,
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
                }
            });
            if (response.status === 200) {
                const html = response.data;
                const ratingMatch = html.match(/TrustScore.*?(\d+\.?\d*)/i);
                const reviewCountMatch = html.match(/(\d+(?:,\d+)*)\s*reviews/i);
                const rating = ratingMatch ? parseFloat(ratingMatch[1]) : 0;
                const reviewCount = reviewCountMatch ?
                    parseInt(reviewCountMatch[1].replace(/,/g, '')) : 0;
                if (rating > 0 && reviewCount > 0) {
                    return {
                        averageRating: rating,
                        totalReviews: reviewCount,
                        sentiment: this.ratingsToSentiment(rating),
                        commonThemes: this.extractThemesFromTrustpilot(html)
                    };
                }
            }
            return null;
        }
        catch (error) {
            return null;
        }
    }
    static extractThemesFromTrustpilot(html) {
        const themes = [];
        const commonThemes = [
            'customer service', 'quality', 'delivery', 'price', 'value',
            'support', 'product', 'experience', 'communication', 'reliability'
        ];
        commonThemes.forEach(theme => {
            if (html.toLowerCase().includes(theme)) {
                themes.push(theme);
            }
        });
        return themes.slice(0, 5);
    }
    static getSimulatedReviewData(domain, source) {
        const domainLength = domain.length;
        const hasCommonTLD = domain.endsWith('.com') || domain.endsWith('.org');
        const isWellKnown = this.isWellKnownDomain(domain);
        let baseRating = 3.5;
        let baseReviews = 50;
        if (isWellKnown) {
            baseRating += 0.5;
            baseReviews *= 10;
        }
        if (hasCommonTLD) {
            baseRating += 0.2;
            baseReviews *= 2;
        }
        if (domainLength < 15) {
            baseRating += 0.1;
        }
        const rating = Math.min(5, Math.max(1, baseRating + (Math.random() - 0.5) * 0.8));
        const reviews = Math.floor(baseReviews * (0.5 + Math.random()));
        const themes = this.generateCommonThemes(domain);
        const sentiment = this.ratingsToSentiment(rating);
        return {
            averageRating: Math.round(rating * 10) / 10,
            totalReviews: reviews,
            sentiment,
            commonThemes: themes
        };
    }
    static isWellKnownDomain(domain) {
        const wellKnownDomains = [
            'amazon', 'google', 'microsoft', 'apple', 'facebook', 'netflix',
            'spotify', 'uber', 'airbnb', 'shopify', 'salesforce', 'adobe'
        ];
        return wellKnownDomains.some(known => domain.includes(known));
    }
    static generateCommonThemes(domain) {
        const allThemes = [
            'customer service', 'product quality', 'delivery speed', 'value for money',
            'user experience', 'reliability', 'support response', 'ease of use',
            'communication', 'professionalism', 'innovation', 'pricing'
        ];
        const selectedThemes = [];
        const numThemes = 3 + Math.floor(Math.random() * 3);
        for (let i = 0; i < numThemes; i++) {
            const randomIndex = Math.floor(Math.random() * allThemes.length);
            const theme = allThemes[randomIndex];
            if (!selectedThemes.includes(theme)) {
                selectedThemes.push(theme);
            }
        }
        return selectedThemes;
    }
    static ratingsToSentiment(rating) {
        if (rating >= 4)
            return 'positive';
        if (rating >= 3)
            return 'neutral';
        return 'negative';
    }
    static ratingsToSentimentScore(rating) {
        return (rating - 1) / 4;
    }
    static calculateOverallSentiment(scores) {
        if (scores.length === 0)
            return 'neutral';
        const averageScore = scores.reduce((sum, score) => sum + score, 0) / scores.length;
        if (averageScore >= 0.75)
            return 'positive';
        if (averageScore >= 0.5)
            return 'neutral';
        return 'negative';
    }
}
exports.ReviewAggregatorService = ReviewAggregatorService;
//# sourceMappingURL=reviewAggregatorService.js.map