'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { 
  Users, 
  Heart, 
  MessageCircle, 
  Share2, 
  TrendingUp, 
  Calendar,
  Target,
  Zap,
  BarChart3,
  ExternalLink
} from 'lucide-react';
import { SocialMediaAnalysis } from '../../types';

interface SocialMediaAnalysisProps {
  analysis: SocialMediaAnalysis;
  companyName: string;
}

const SocialMediaAnalysisComponent: React.FC<SocialMediaAnalysisProps> = ({ 
  analysis, 
  companyName 
}) => {
  if (!analysis || analysis.platforms.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-xl shadow-lg p-6"
      >
        <div className="text-center py-8">
          <Users className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No Social Media Presence Detected
          </h3>
          <p className="text-gray-500">
            {companyName} doesn't appear to have active social media accounts on major platforms.
          </p>
          <div className="mt-4 p-4 bg-blue-50 rounded-lg">
            <h4 className="font-medium text-blue-900 mb-2">Recommendations:</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Establish presence on LinkedIn for B2B engagement</li>
              <li>• Consider Instagram for visual content marketing</li>
              <li>• Use Twitter for real-time customer engagement</li>
            </ul>
          </div>
        </div>
      </motion.div>
    );
  }

  const getPlatformIcon = (platform: string) => {
    const icons: { [key: string]: string } = {
      linkedin: '💼',
      twitter: '🐦',
      facebook: '📘',
      instagram: '📸'
    };
    return icons[platform] || '📱';
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  return (
    <div className="space-y-6">
      {/* Overview */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl shadow-lg p-6 text-white"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold">Social Media Intelligence</h2>
          <TrendingUp className="h-8 w-8" />
        </div>
        
        {/* Demo data notification */}
        {analysis.platforms.some(p => p.url?.startsWith('#demo-')) && (
          <div className="mb-4 p-3 bg-white/20 rounded-lg border border-white/30">
            <div className="flex items-center text-sm">
              <div className="w-2 h-2 bg-yellow-300 rounded-full mr-2"></div>
              <span>Some data shown is simulated for demonstration purposes</span>
            </div>
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-3xl font-bold">{analysis.platforms.length}</div>
            <div className="text-purple-100">Active Platforms</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold">{analysis.overallEngagement}%</div>
            <div className="text-purple-100">Avg Engagement</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold">{analysis.viralContent.length}</div>
            <div className="text-purple-100">Viral Posts</div>
          </div>
        </div>
      </motion.div>

      {/* Platform Performance */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white rounded-xl shadow-lg p-6"
      >
        <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
          <BarChart3 className="h-6 w-6 mr-2 text-blue-500" />
          Platform Performance
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {analysis.platforms.map((platform, index) => (
            <motion.div
              key={platform.platform}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
              className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center">
                  <span className="text-2xl mr-2">{getPlatformIcon(platform.platform)}</span>
                  <div>
                    <h4 className="font-semibold capitalize">{platform.platform}</h4>
                    <p className="text-sm text-gray-500">{platform.handle}</p>
                  </div>
                </div>
                {platform.url.startsWith('#demo-') ? (
                  <div className="text-gray-400 text-xs bg-gray-100 px-2 py-1 rounded">
                    Demo Data
                  </div>
                ) : (
                  <a
                    href={platform.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-500 hover:text-blue-700"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                )}
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Followers:</span>
                  <span className="font-medium">{formatNumber(platform.followers)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Engagement:</span>
                  <span className="font-medium text-green-600">{platform.engagementRate}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Posts:</span>
                  <span className="font-medium">{platform.posts}</span>
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-gray-100">
                <div className="flex justify-between text-sm">
                  <div className="flex items-center">
                    <Heart className="h-3 w-3 text-red-500 mr-1" />
                    {formatNumber(platform.avgLikes)}
                  </div>
                  <div className="flex items-center">
                    <MessageCircle className="h-3 w-3 text-blue-500 mr-1" />
                    {formatNumber(platform.avgComments)}
                  </div>
                  <div className="flex items-center">
                    <Share2 className="h-3 w-3 text-green-500 mr-1" />
                    {formatNumber(platform.avgShares)}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Content Strategy */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white rounded-xl shadow-lg p-6"
      >
        <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
          <Target className="h-6 w-6 mr-2 text-green-500" />
          Content Strategy Analysis
        </h3>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <h4 className="font-semibold text-gray-900 mb-3">Primary Content Themes</h4>
            <div className="space-y-2">
              {analysis.contentStrategy.primaryThemes.map((theme, index) => (
                <div key={index} className="flex items-center">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                  <span className="text-gray-700">{theme}</span>
                </div>
              ))}
            </div>
          </div>
          
          <div>
            <h4 className="font-semibold text-gray-900 mb-3">Engagement Tactics</h4>
            <div className="space-y-2">
              {analysis.contentStrategy.engagementTactics.map((tactic, index) => (
                <div key={index} className="flex items-center">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                  <span className="text-gray-700">{tactic}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center mb-2">
            <Calendar className="h-5 w-5 text-gray-600 mr-2" />
            <span className="font-medium text-gray-900">Posting Pattern</span>
          </div>
          <p className="text-gray-700">{analysis.contentStrategy.postingPattern}</p>
        </div>
      </motion.div>

      {/* Viral Content */}
      {analysis.viralContent.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-xl shadow-lg p-6"
        >
          <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
            <Zap className="h-6 w-6 mr-2 text-yellow-500" />
            Viral Content Analysis
          </h3>
          
          <div className="space-y-4">
            {analysis.viralContent.slice(0, 3).map((content, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center">
                    <span className="text-lg mr-2">{getPlatformIcon(content.platform)}</span>
                    <span className="font-medium capitalize">{content.platform}</span>
                  </div>
                  <div className="text-sm text-gray-500">
                    Viral Score: {formatNumber(content.viralScore)}
                  </div>
                </div>
                
                <p className="text-gray-700 mb-3 line-clamp-2">{content.post.content}</p>
                
                <div className="flex flex-wrap gap-2">
                  {content.reasons.map((reason, reasonIndex) => (
                    <span
                      key={reasonIndex}
                      className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full"
                    >
                      {reason}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Competitive Insights */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-white rounded-xl shadow-lg p-6"
      >
        <h3 className="text-xl font-bold text-gray-900 mb-6">Competitive Insights</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <h4 className="font-semibold text-green-600 mb-3 flex items-center">
              <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
              Strengths
            </h4>
            <ul className="space-y-2">
              {analysis.competitiveInsights.strengths.map((strength, index) => (
                <li key={index} className="text-sm text-gray-700">• {strength}</li>
              ))}
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold text-red-600 mb-3 flex items-center">
              <div className="w-3 h-3 bg-red-500 rounded-full mr-2"></div>
              Weaknesses
            </h4>
            <ul className="space-y-2">
              {analysis.competitiveInsights.weaknesses.map((weakness, index) => (
                <li key={index} className="text-sm text-gray-700">• {weakness}</li>
              ))}
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold text-blue-600 mb-3 flex items-center">
              <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
              Opportunities
            </h4>
            <ul className="space-y-2">
              {analysis.competitiveInsights.opportunities.map((opportunity, index) => (
                <li key={index} className="text-sm text-gray-700">• {opportunity}</li>
              ))}
            </ul>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default SocialMediaAnalysisComponent;