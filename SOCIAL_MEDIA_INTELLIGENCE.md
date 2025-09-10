# Social Media Intelligence Feature

## Overview

The Social Media Intelligence feature provides comprehensive analysis of competitor social media presence across major platforms including LinkedIn, Twitter, Facebook, and Instagram. This feature tracks engagement rates, posting frequency, content themes, and identifies viral content and successful campaigns.

## Features

### 🔍 Platform Detection
- Automatically discovers social media profiles for competitors
- Supports LinkedIn, Twitter, Facebook, and Instagram
- Validates and verifies profile authenticity

### 📊 Engagement Analysis
- Tracks engagement rates across all platforms
- Monitors likes, comments, shares, and overall interaction
- Calculates average engagement metrics
- Identifies best-performing platforms

### 📅 Posting Frequency Analysis
- Daily, weekly, and monthly posting patterns
- Content consistency tracking
- Optimal posting time identification

### 🎯 Content Theme Analysis
- Identifies primary content themes and categories
- Tracks theme performance and engagement
- Analyzes content strategy effectiveness

### 🚀 Viral Content Detection
- Identifies high-performing posts that went viral
- Analyzes viral content characteristics
- Provides insights into successful campaign elements

### 💡 Competitive Insights
- Strengths and weaknesses analysis
- Opportunity identification
- Strategic recommendations

## API Endpoints

### Analyze Social Media Presence
```http
POST /api/social-media/analyze
Content-Type: application/json
Authorization: Bearer <token>

{
  "companyName": "TechCorp",
  "domain": "techcorp.com"
}
```

### Get Platform Data
```http
GET /api/social-media/platforms/{domain}
Authorization: Bearer <token>
```

### Get Engagement Metrics
```http
GET /api/social-media/engagement/{domain}
Authorization: Bearer <token>
```

### Get Content Analysis
```http
GET /api/social-media/content/{domain}
Authorization: Bearer <token>
```

### Get Competitive Insights
```http
GET /api/social-media/insights/{domain}
Authorization: Bearer <token>
```

## Data Structure

### Social Media Analysis Response
```typescript
interface SocialMediaAnalysis {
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
```

### Platform Data Structure
```typescript
interface SocialMediaData {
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
}
```

## Frontend Components

### SocialMediaAnalysis Component
- Comprehensive social media analysis display
- Platform performance visualization
- Content strategy insights
- Viral content showcase
- Competitive analysis

### SocialMediaWidget Component
- Dashboard widget for quick insights
- Key metrics overview
- Top-performing platforms
- Engagement summaries

## Integration

### Backend Integration
The social media intelligence service is integrated into the main analysis orchestrator:

```typescript
// Get social media intelligence
let socialMediaAnalysis;
try {
  socialMediaAnalysis = await SocialMediaIntelligenceService.analyzeSocialMediaPresence(
    scrapedData.title || companyName,
    domain
  );
} catch (error) {
  console.error(`Error getting social media analysis for ${domain}:`, error);
  socialMediaAnalysis = undefined;
}
```

### Frontend Integration
Social media analysis is displayed as a dedicated tab in the competitor analysis results:

```typescript
{activeTab === 'social' && competitor.socialMediaAnalysis && (
  <SocialMediaAnalysisComponent 
    analysis={competitor.socialMediaAnalysis}
    companyName={competitor.companyName}
  />
)}
```

## Caching Strategy

- Redis caching with 1-hour TTL
- Cache key format: `social_media:{domain}`
- Automatic cache invalidation on data updates

## Error Handling

- Graceful degradation when social media data is unavailable
- Fallback to empty analysis structure
- Comprehensive error logging
- User-friendly error messages

## Testing

Run the social media intelligence tests:

```bash
node test-social-media.js
```

Test coverage includes:
- Social media presence analysis
- Platform-specific data retrieval
- Engagement metrics calculation
- Content analysis
- Competitive insights generation

## Performance Considerations

- Asynchronous processing for multiple platforms
- Efficient data aggregation algorithms
- Optimized database queries with JSONB indexing
- Rate limiting to prevent API abuse

## Future Enhancements

### Planned Features
- Real-time social media monitoring
- Sentiment analysis of social media posts
- Influencer identification and analysis
- Social media ROI calculation
- Automated reporting and alerts

### API Integrations
- Twitter API v2 integration
- LinkedIn Marketing API
- Facebook Graph API
- Instagram Basic Display API

## Security & Privacy

- No storage of personal user data
- Compliance with platform terms of service
- Rate limiting and request throttling
- Secure API key management

## Monitoring & Analytics

- Performance metrics tracking
- API usage monitoring
- Error rate analysis
- User engagement metrics

## Support

For issues or questions regarding the Social Media Intelligence feature:

1. Check the troubleshooting guide
2. Review API documentation
3. Contact the development team
4. Submit bug reports through the issue tracker

---

**Note**: This feature uses mock data for demonstration purposes. In production, integrate with actual social media APIs for real-time data collection.