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