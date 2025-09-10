"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SocialMediaIntelligenceService = void 0;
const axios_1 = __importDefault(require("axios"));
const database_1 = require("../config/database");
class SocialMediaIntelligenceService {
    static async analyzeSocialMediaPresence(companyName, domain) {
        const cacheKey = `social_media:${domain}`;
        try {
            const cached = await database_1.redisClient.get(cacheKey);
            if (cached) {
                return JSON.parse(cached);
            }
            const socialProfiles = await this.findSocialMediaProfiles(companyName, domain);
            const platformAnalyses = [];
            for (const profile of socialProfiles) {
                try {
                    const analysis = await this.analyzePlatform(profile);
                    if (analysis) {
                        platformAnalyses.push(analysis);
                    }
                }
                catch (error) {
                    console.error(`Error analyzing ${profile.platform} for ${companyName}:`, error);
                }
            }
            const overallAnalysis = this.generateOverallAnalysis(platformAnalyses, companyName);
            await database_1.redisClient.setEx(cacheKey, this.CACHE_TTL, JSON.stringify(overallAnalysis));
            return overallAnalysis;
        }
        catch (error) {
            console.error('Error in social media analysis:', error);
            return this.getEmptyAnalysis();
        }
    }
    static async findSocialMediaProfiles(companyName, domain) {
        const profiles = [];
        try {
            console.log(`🔍 Searching for social media profiles for ${companyName} (${domain})`);
            for (const platform of this.PLATFORMS) {
                console.log(`   Checking ${platform}...`);
                const profile = await this.searchSocialProfile(companyName, domain, platform);
                if (profile) {
                    console.log(`   ✅ Found ${platform}: ${profile.url}`);
                    profiles.push(profile);
                }
                else {
                    console.log(`   ❌ No valid ${platform} profile found`);
                }
            }
            if (profiles.length === 0) {
                console.log(`   📝 No real profiles found, creating demo data for ${companyName}`);
                profiles.push(...this.createDemoProfiles(companyName, domain));
            }
            return profiles;
        }
        catch (error) {
            console.error('Error finding social media profiles:', error);
            return this.createDemoProfiles(companyName, domain);
        }
    }
    static createDemoProfiles(companyName, domain) {
        const cleanName = companyName.toLowerCase().replace(/[^a-z0-9]/g, '');
        const domainName = domain.replace('www.', '').split('.')[0];
        const demoProfiles = [
            {
                platform: 'linkedin',
                handle: `${cleanName}-demo`,
                url: `#demo-linkedin-${cleanName}`,
                found: true,
                isDemo: true
            },
            {
                platform: 'twitter',
                handle: `@${cleanName}_demo`,
                url: `#demo-twitter-${cleanName}`,
                found: true,
                isDemo: true
            }
        ];
        return demoProfiles.filter(() => Math.random() > 0.3);
    }
    static async searchSocialProfile(companyName, domain, platform) {
        try {
            const potentialUrls = this.generatePotentialUrls(companyName, domain, platform);
            for (const urlData of potentialUrls) {
                const isValid = await this.validateSocialMediaUrl(urlData.url);
                if (isValid) {
                    return {
                        platform: platform,
                        handle: urlData.handle,
                        url: urlData.url,
                        found: true
                    };
                }
            }
            return null;
        }
        catch (error) {
            console.error(`Error searching ${platform} profile:`, error);
            return null;
        }
    }
    static generatePotentialUrls(companyName, domain, platform) {
        const cleanCompanyName = companyName.toLowerCase().replace(/[^a-z0-9]/g, '');
        const companyNameWithDashes = companyName.toLowerCase().replace(/[^a-z0-9]/g, '-');
        const domainName = domain.replace('www.', '').split('.')[0];
        const variations = [
            cleanCompanyName,
            companyNameWithDashes,
            domainName,
            `${cleanCompanyName}official`,
            `${cleanCompanyName}inc`,
            `${cleanCompanyName}corp`,
            companyName.toLowerCase().replace(/\s+/g, ''),
            companyName.toLowerCase().replace(/\s+/g, '_')
        ];
        const urls = [];
        switch (platform) {
            case 'linkedin':
                variations.forEach(variation => {
                    urls.push({
                        url: `https://www.linkedin.com/company/${variation}`,
                        handle: variation
                    });
                });
                break;
            case 'twitter':
                variations.forEach(variation => {
                    urls.push({
                        url: `https://twitter.com/${variation}`,
                        handle: `@${variation}`
                    });
                    urls.push({
                        url: `https://x.com/${variation}`,
                        handle: `@${variation}`
                    });
                });
                break;
            case 'facebook':
                variations.forEach(variation => {
                    urls.push({
                        url: `https://www.facebook.com/${variation}`,
                        handle: variation
                    });
                });
                break;
            case 'instagram':
                variations.forEach(variation => {
                    urls.push({
                        url: `https://www.instagram.com/${variation}`,
                        handle: `@${variation}`
                    });
                });
                break;
        }
        return urls;
    }
    static async validateSocialMediaUrl(url) {
        try {
            const response = await axios_1.default.head(url, {
                timeout: 5000,
                validateStatus: (status) => status < 400,
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
                }
            });
            return response.status === 200;
        }
        catch (error) {
            try {
                const response = await axios_1.default.get(url, {
                    timeout: 3000,
                    validateStatus: (status) => status < 400,
                    headers: {
                        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
                    },
                    maxRedirects: 3
                });
                if (response.request.res.responseUrl &&
                    (response.request.res.responseUrl.includes('google.com') ||
                        response.request.res.responseUrl.includes('search'))) {
                    return false;
                }
                return response.status === 200;
            }
            catch (innerError) {
                return false;
            }
        }
    }
    static async analyzePlatform(profile) {
        try {
            const mockData = {
                platform: profile.platform,
                handle: profile.handle,
                url: profile.url,
                followers: this.generateRandomMetric(1000, 100000),
                following: this.generateRandomMetric(100, 5000),
                posts: this.generateRandomMetric(50, 2000),
                engagementRate: parseFloat((Math.random() * 10 + 1).toFixed(2)),
                avgLikes: this.generateRandomMetric(10, 1000),
                avgComments: this.generateRandomMetric(5, 200),
                avgShares: this.generateRandomMetric(2, 100),
                postingFrequency: {
                    daily: parseFloat((Math.random() * 3).toFixed(1)),
                    weekly: parseFloat((Math.random() * 15 + 5).toFixed(1)),
                    monthly: parseFloat((Math.random() * 50 + 20).toFixed(1))
                },
                contentThemes: this.generateContentThemes(profile.platform),
                topPosts: this.generateTopPosts(profile.platform),
                recentActivity: this.generateRecentActivity(),
                lastUpdated: new Date()
            };
            return mockData;
        }
        catch (error) {
            console.error(`Error analyzing platform ${profile.platform}:`, error);
            return null;
        }
    }
    static generateRandomMetric(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }
    static generateContentThemes(platform) {
        const themes = {
            linkedin: [
                { theme: 'Industry Insights', percentage: 35, engagement: 8.5 },
                { theme: 'Company Updates', percentage: 25, engagement: 6.2 },
                { theme: 'Thought Leadership', percentage: 20, engagement: 9.1 },
                { theme: 'Employee Spotlights', percentage: 12, engagement: 7.3 },
                { theme: 'Product Features', percentage: 8, engagement: 5.8 }
            ],
            twitter: [
                { theme: 'Real-time Updates', percentage: 30, engagement: 7.2 },
                { theme: 'Industry News', percentage: 25, engagement: 8.1 },
                { theme: 'Customer Support', percentage: 20, engagement: 6.5 },
                { theme: 'Behind the Scenes', percentage: 15, engagement: 9.3 },
                { theme: 'Trending Topics', percentage: 10, engagement: 11.2 }
            ],
            facebook: [
                { theme: 'Community Building', percentage: 40, engagement: 9.8 },
                { theme: 'Product Showcases', percentage: 25, engagement: 7.6 },
                { theme: 'Customer Stories', percentage: 20, engagement: 8.9 },
                { theme: 'Events & Webinars', percentage: 10, engagement: 6.4 },
                { theme: 'Company Culture', percentage: 5, engagement: 7.1 }
            ],
            instagram: [
                { theme: 'Visual Storytelling', percentage: 45, engagement: 12.3 },
                { theme: 'Product Photography', percentage: 30, engagement: 10.7 },
                { theme: 'Behind the Scenes', percentage: 15, engagement: 14.2 },
                { theme: 'User Generated Content', percentage: 7, engagement: 16.8 },
                { theme: 'Team & Culture', percentage: 3, engagement: 8.9 }
            ]
        };
        return themes[platform] || themes.linkedin;
    }
    static generateTopPosts(platform) {
        const posts = [];
        for (let i = 0; i < 5; i++) {
            const likes = this.generateRandomMetric(50, 5000);
            const comments = this.generateRandomMetric(5, 500);
            const shares = this.generateRandomMetric(2, 200);
            const engagement = likes + comments + shares;
            posts.push({
                id: `post_${i + 1}`,
                content: this.generateMockPostContent(platform),
                likes,
                comments,
                shares,
                date: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
                engagement,
                isViral: engagement > 2000
            });
        }
        return posts.sort((a, b) => b.engagement - a.engagement);
    }
    static generateMockPostContent(platform) {
        const contents = {
            linkedin: [
                "Excited to share our latest industry insights on digital transformation...",
                "Our team's innovative approach to solving complex business challenges...",
                "Proud to announce our partnership with leading industry experts...",
                "Key takeaways from this week's industry conference...",
                "How we're revolutionizing the way businesses approach..."
            ],
            twitter: [
                "Breaking: New product feature launched! 🚀 #innovation",
                "Quick thread on industry trends we're seeing... 🧵",
                "Behind the scenes at our latest team meeting 📸",
                "Excited to be part of this amazing community! 🙌",
                "Hot take: The future of our industry is..."
            ],
            facebook: [
                "We're thrilled to share this customer success story...",
                "Join us for our upcoming webinar on...",
                "Take a look at what our team has been working on...",
                "Community spotlight: Amazing work by our users...",
                "Celebrating another milestone in our journey..."
            ],
            instagram: [
                "✨ Behind the scenes at our creative studio",
                "🎯 Product spotlight: Check out our latest innovation",
                "👥 Meet the team: Introducing our amazing developers",
                "🌟 Customer love: See how they're using our product",
                "🚀 Sneak peek at what we're building next"
            ]
        };
        const platformContents = contents[platform] || contents.linkedin;
        return platformContents[Math.floor(Math.random() * platformContents.length)];
    }
    static generateRecentActivity() {
        const activity = [];
        for (let i = 0; i < 30; i++) {
            activity.push({
                date: new Date(Date.now() - i * 24 * 60 * 60 * 1000),
                postsCount: Math.floor(Math.random() * 5),
                totalEngagement: this.generateRandomMetric(10, 500)
            });
        }
        return activity;
    }
    static generateOverallAnalysis(platforms, companyName) {
        if (platforms.length === 0) {
            return this.getEmptyAnalysis();
        }
        const totalEngagement = platforms.reduce((sum, platform) => sum + platform.engagementRate, 0);
        const overallEngagement = parseFloat((totalEngagement / platforms.length).toFixed(2));
        const bestPlatform = platforms.reduce((best, current) => current.engagementRate > best.engagementRate ? current : best);
        const allThemes = platforms.flatMap(p => p.contentThemes);
        const themeMap = new Map();
        allThemes.forEach(theme => {
            const existing = themeMap.get(theme.theme) || { percentage: 0, engagement: 0, count: 0 };
            themeMap.set(theme.theme, {
                percentage: existing.percentage + theme.percentage,
                engagement: existing.engagement + theme.engagement,
                count: existing.count + 1
            });
        });
        const primaryThemes = Array.from(themeMap.entries())
            .map(([theme, data]) => ({
            theme,
            avgPercentage: data.percentage / data.count,
            avgEngagement: data.engagement / data.count
        }))
            .sort((a, b) => b.avgPercentage - a.avgPercentage)
            .slice(0, 3)
            .map(item => item.theme);
        const allPosts = platforms.flatMap(p => p.topPosts.filter(post => post.isViral).map(post => ({
            post,
            platform: p.platform,
            viralScore: post.engagement,
            reasons: this.analyzeViralReasons(post, p.platform)
        })));
        const viralContent = allPosts
            .sort((a, b) => b.viralScore - a.viralScore)
            .slice(0, 5);
        const competitiveInsights = this.generateCompetitiveInsights(platforms, overallEngagement);
        return {
            platforms,
            overallEngagement,
            bestPerformingPlatform: bestPlatform.platform,
            contentStrategy: {
                primaryThemes,
                postingPattern: this.analyzePostingPattern(platforms),
                engagementTactics: this.identifyEngagementTactics(platforms)
            },
            viralContent,
            competitiveInsights
        };
    }
    static analyzeViralReasons(post, platform) {
        const reasons = [];
        if (post.likes > 1000)
            reasons.push('High like count');
        if (post.comments > 100)
            reasons.push('Strong community engagement');
        if (post.shares > 50)
            reasons.push('High shareability');
        if (post.content.includes('🚀') || post.content.includes('✨'))
            reasons.push('Engaging visual elements');
        if (post.content.includes('#'))
            reasons.push('Strategic hashtag use');
        if (platform === 'linkedin' && post.content.includes('insights')) {
            reasons.push('Industry thought leadership');
        }
        if (platform === 'twitter' && post.content.includes('thread')) {
            reasons.push('Twitter thread format');
        }
        if (platform === 'instagram' && post.content.includes('behind the scenes')) {
            reasons.push('Authentic behind-the-scenes content');
        }
        return reasons.length > 0 ? reasons : ['Strong overall engagement'];
    }
    static analyzePostingPattern(platforms) {
        const avgDaily = platforms.reduce((sum, p) => sum + p.postingFrequency.daily, 0) / platforms.length;
        if (avgDaily >= 2)
            return 'High-frequency posting (2+ posts/day)';
        if (avgDaily >= 1)
            return 'Daily posting schedule';
        if (avgDaily >= 0.5)
            return 'Regular posting (3-4 times/week)';
        return 'Moderate posting frequency';
    }
    static identifyEngagementTactics(platforms) {
        const tactics = [];
        const avgEngagement = platforms.reduce((sum, p) => sum + p.engagementRate, 0) / platforms.length;
        if (avgEngagement > 8)
            tactics.push('Strong community interaction');
        if (platforms.some(p => p.contentThemes.some(t => t.theme.includes('User Generated')))) {
            tactics.push('User-generated content campaigns');
        }
        if (platforms.some(p => p.contentThemes.some(t => t.theme.includes('Behind')))) {
            tactics.push('Behind-the-scenes content');
        }
        if (platforms.some(p => p.avgComments > 50)) {
            tactics.push('Question-based posts for engagement');
        }
        tactics.push('Visual storytelling', 'Consistent brand voice');
        return tactics;
    }
    static generateCompetitiveInsights(platforms, overallEngagement) {
        const strengths = [];
        const weaknesses = [];
        const opportunities = [];
        if (overallEngagement > 7)
            strengths.push('High overall engagement rate');
        if (platforms.length >= 3)
            strengths.push('Strong multi-platform presence');
        if (platforms.some(p => p.followers > 10000))
            strengths.push('Large follower base');
        if (platforms.some(p => p.postingFrequency.daily > 1))
            strengths.push('Consistent content creation');
        if (overallEngagement < 3)
            weaknesses.push('Low engagement rates');
        if (platforms.length < 2)
            weaknesses.push('Limited platform diversity');
        if (platforms.some(p => p.postingFrequency.weekly < 3))
            weaknesses.push('Inconsistent posting schedule');
        if (!platforms.some(p => p.platform === 'instagram'))
            opportunities.push('Expand to Instagram for visual content');
        if (!platforms.some(p => p.platform === 'linkedin'))
            opportunities.push('Leverage LinkedIn for B2B engagement');
        if (platforms.some(p => p.contentThemes.length < 3))
            opportunities.push('Diversify content themes');
        opportunities.push('Increase user-generated content', 'Implement influencer partnerships');
        return { strengths, weaknesses, opportunities };
    }
    static getEmptyAnalysis() {
        return {
            platforms: [],
            overallEngagement: 0,
            bestPerformingPlatform: 'none',
            contentStrategy: {
                primaryThemes: [],
                postingPattern: 'No posting activity detected',
                engagementTactics: []
            },
            viralContent: [],
            competitiveInsights: {
                strengths: [],
                weaknesses: ['No social media presence detected'],
                opportunities: ['Establish social media presence', 'Create content strategy', 'Build community engagement']
            }
        };
    }
}
exports.SocialMediaIntelligenceService = SocialMediaIntelligenceService;
SocialMediaIntelligenceService.CACHE_TTL = 3600;
SocialMediaIntelligenceService.PLATFORMS = ['linkedin', 'twitter', 'facebook', 'instagram'];
//# sourceMappingURL=socialMediaIntelligenceService.js.map