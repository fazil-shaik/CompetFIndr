export interface User {
  id: string;
  email: string;
  subscription: 'free' | 'premium';
  createdAt: Date;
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

export interface CompetitorAnalysis {
  id: string;
  url: string;
  companyName: string;
  strengths: Insight[];
  weaknesses: Insight[];
  opportunities: Insight[];
  seoMetrics: SEOData;
  reviewSummary: ReviewData;
  socialMediaAnalysis?: SocialMediaAnalysis;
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

export interface AuthResponse {
  token: string;
  user: User;
}

export interface AnalysisResponse {
  id: string;
  analysisId?: string;
  status: 'processing' | 'completed' | 'failed';
  progress?: number;
  message?: string;
  results?: CompetitorAnalysis[];
  competitors?: CompetitorAnalysis[];
  summary?: string;
  error?: string;
}