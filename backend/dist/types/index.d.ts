export interface User {
    id: string;
    email: string;
    password: string;
    subscription: string;
    createdAt: Date;
}
export interface AuthRequest {
    email: string;
    password: string;
}
export interface AuthResponse {
    token: string;
    user: {
        id: string;
        email: string;
        subscription: string;
        createdAt?: Date;
    };
}
export interface AnalysisResponse {
    analysisId: string;
    status: string;
    progress?: number;
    competitors?: CompetitorAnalysis[];
    summary?: string;
}
export interface AnalysisHistory {
    id: string;
    userId: string;
    competitorUrls: string[];
    status: string;
    createdAt: Date;
    reportUrl?: string;
}
export interface CompetitorAnalysis {
    id: string;
    url: string;
    companyName: string;
    scrapedData: ScrapedData;
    seoMetrics: SEOData;
    reviewSummary: ReviewData;
    socialMediaAnalysis?: SocialMediaAnalysis;
    strengths?: Insight[];
    weaknesses?: Insight[];
    opportunities?: Insight[];
    threats?: Insight[];
    competitorInsights?: {
        strengths: string[];
        weaknesses: string[];
        opportunities: string[];
        threats: string[];
    };
    lastAnalyzed: Date;
}
export interface ScrapedData {
    title: string;
    description: string;
    content?: string;
    url?: string;
    keywords: string[];
    headings: {
        h1: string[];
        h2: string[];
        h3: string[];
    };
    images: {
        src: string;
        alt: string;
    }[];
    links: {
        href: string;
        text: string;
        isExternal: boolean;
    }[];
    socialMedia: {
        platform: string;
        url: string;
    }[];
    contactInfo: {
        emails: string[];
        phones: string[];
        addresses: string[];
    };
    technologies: string[];
    services?: string[];
    valuePropositions?: string[];
    pricing?: string[];
    loadTime: number;
    wordCount: number;
    lastScraped: Date;
}
export interface SEOData {
    domainAuthority: number;
    keywords: string[];
    backlinks: number;
    organicTraffic: number;
}
export interface ReviewData {
    averageRating: number;
    totalReviews: number;
    sources: {
        platform: string;
        rating: number;
        reviewCount: number;
        url: string;
    }[];
    sentiment: {
        positive: number;
        negative: number;
        neutral: number;
    } | string;
    commonTopics: {
        topic: string;
        mentions: number;
        sentiment: 'positive' | 'negative' | 'neutral';
    }[];
    commonThemes?: {
        topic: string;
        mentions: number;
        sentiment: 'positive' | 'negative' | 'neutral';
    }[];
    lastUpdated: Date;
}
export interface SocialMediaData {
    platform: string;
    handle: string;
    url: string;
    followers: number;
    following: number;
    posts: number;
    engagementRate: number;
    avgLikes: number;
    avgComments: number;
    avgShares: number;
    postingFrequency: {
        daily: number;
        weekly: number;
        monthly: number;
    };
    contentThemes: {
        theme: string;
        percentage: number;
        engagement: number;
    }[];
    topPosts: {
        id: string;
        content: string;
        likes: number;
        comments: number;
        shares: number;
        date: Date;
        engagement: number;
        isViral: boolean;
    }[];
    recentActivity: {
        date: Date;
        postsCount: number;
        totalEngagement: number;
    }[];
    lastUpdated: Date;
    isDemo?: boolean;
    source?: 'website' | 'search' | 'demo';
}
export interface SocialMediaAnalysis {
    platforms: SocialMediaData[];
    overallEngagement: number;
    bestPerformingPlatform: string;
    contentStrategy: {
        primaryThemes: string[];
        postingPattern: string;
        engagementTactics: string[];
    };
    viralContent: {
        post: any;
        platform: string;
        viralScore: number;
        reasons: string[];
    }[];
    competitiveInsights: {
        strengths: string[];
        weaknesses: string[];
        opportunities: string[];
    };
}
export interface Insight {
    type: 'strength' | 'weakness' | 'opportunity' | 'threat';
    title: string;
    description: string;
    impact: 'high' | 'medium' | 'low';
    category: string;
    confidence?: number;
    data?: any;
}
//# sourceMappingURL=index.d.ts.map