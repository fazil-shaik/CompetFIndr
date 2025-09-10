'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Share2, TrendingUp, Users, Zap } from 'lucide-react';
import { SocialMediaAnalysis } from '../../types';

interface SocialMediaWidgetProps {
  analyses: SocialMediaAnalysis[];
  className?: string;
}

const SocialMediaWidget: React.FC<SocialMediaWidgetProps> = ({ 
  analyses, 
  className = '' 
}) => {
  if (!analyses || analyses.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20 ${className}`}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white flex items-center">
            <Share2 className="w-5 h-5 mr-2 text-blue-400" />
            Social Media Intelligence
          </h3>
        </div>
        <div className="text-center py-8">
          <Share2 className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <p className="text-gray-400">No social media data available</p>
          <p className="text-sm text-gray-500 mt-2">
            Run a competitor analysis to see social media insights
          </p>
        </div>
      </motion.div>
    );
  }

  // Calculate aggregate metrics
  const totalPlatforms = analyses.reduce((sum, analysis) => sum + analysis.platforms.length, 0);
  const avgEngagement = analyses.reduce((sum, analysis) => sum + analysis.overallEngagement, 0) / analyses.length;
  const totalViralContent = analyses.reduce((sum, analysis) => sum + analysis.viralContent.length, 0);
  
  // Get top performing platforms
  const allPlatforms = analyses.flatMap(analysis => analysis.platforms);
  const platformPerformance = allPlatforms.reduce((acc, platform) => {
    if (!acc[platform.platform]) {
      acc[platform.platform] = { count: 0, totalEngagement: 0, totalFollowers: 0 };
    }
    acc[platform.platform].count++;
    acc[platform.platform].totalEngagement += platform.engagementRate;
    acc[platform.platform].totalFollowers += platform.followers;
    return acc;
  }, {} as any);

  const topPlatforms = Object.entries(platformPerformance)
    .map(([platform, data]: [string, any]) => ({
      platform,
      avgEngagement: data.totalEngagement / data.count,
      totalFollowers: data.totalFollowers,
      count: data.count
    }))
    .sort((a, b) => b.avgEngagement - a.avgEngagement)
    .slice(0, 3);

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
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20 ${className}`}
    >
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-white flex items-center">
          <Share2 className="w-5 h-5 mr-2 text-blue-400" />
          Social Media Intelligence
        </h3>
        <div className="text-sm text-gray-400">
          {analyses.length} competitor{analyses.length !== 1 ? 's' : ''} analyzed
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-400">{totalPlatforms}</div>
          <div className="text-xs text-gray-400">Total Platforms</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-green-400">{avgEngagement.toFixed(1)}%</div>
          <div className="text-xs text-gray-400">Avg Engagement</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-yellow-400">{totalViralContent}</div>
          <div className="text-xs text-gray-400">Viral Posts</div>
        </div>
      </div>

      {/* Top Platforms */}
      <div className="space-y-3">
        <h4 className="text-sm font-medium text-gray-300 mb-3">Top Performing Platforms</h4>
        {topPlatforms.map((platform, index) => (
          <div key={platform.platform} className="flex items-center justify-between">
            <div className="flex items-center">
              <span className="text-lg mr-2">{getPlatformIcon(platform.platform)}</span>
              <div>
                <div className="text-sm font-medium text-white capitalize">
                  {platform.platform}
                </div>
                <div className="text-xs text-gray-400">
                  {formatNumber(platform.totalFollowers)} followers
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm font-medium text-green-400">
                {platform.avgEngagement.toFixed(1)}%
              </div>
              <div className="text-xs text-gray-400">engagement</div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Insights */}
      <div className="mt-6 pt-4 border-t border-white/10">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center text-gray-300">
            <TrendingUp className="w-4 h-4 mr-1" />
            <span>Social presence detected</span>
          </div>
          <div className="flex items-center text-blue-400">
            <Zap className="w-4 h-4 mr-1" />
            <span>Active engagement</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default SocialMediaWidget;