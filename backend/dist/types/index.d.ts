export interface User {
    id: string;
    email: string;
    password?: string;
    createdAt: Date;
    subscription: 'free' | 'premium';
}
export interface Insight {
    category: string;
    description: string;
    confidence: number;
    sources: string[];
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
    sentiment: 'positive' | 'neutral' | 'negative';
    commonThemes: string[];
}
export interface CompetitorAnalysis {
    id: string;
    url: string;
    companyName: string;
    strengths: Insight[];
    weaknesses: Insight[];
    opportunities: Insight[];
    seoMetrics: SEOData;
    reviewSummary: ReviewData;
    lastAnalyzed: Date;
}
export interface AnalysisHistory {
    id: string;
    userId: string;
    competitorUrls: string[];
    status: 'processing' | 'completed' | 'failed';
    createdAt: Date;
    reportUrl?: string;
    competitors?: CompetitorAnalysis[];
    summary?: string;
}
export interface AnalysisRequest {
    urls: string[];
    userId: string;
}
export interface AnalysisResponse {
    analysisId: string;
    status: 'started' | 'processing' | 'completed' | 'failed';
    progress?: number;
    competitors?: CompetitorAnalysis[];
    summary?: string;
}
export interface ScrapedData {
    url: string;
    title: string;
    description: string;
    content: string;
    pricing: string[];
    services: string[];
    valuePropositions: string[];
}
export interface AuthRequest {
    email: string;
    password: string;
}
export interface AuthResponse {
    token: string;
    user: Omit<User, 'password'>;
}
//# sourceMappingURL=index.d.ts.map