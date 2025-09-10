'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Download, Plus, TrendingUp, TrendingDown, Target,
  ExternalLink, Star, BarChart3, Globe, Users, Award, AlertTriangle, Share2
} from 'lucide-react';
import { CompetitorAnalysis, Insight } from '../../types';
import SocialMediaAnalysisComponent from './SocialMediaAnalysis';
import toast from 'react-hot-toast';

interface AnalysisResultsProps {
  competitors: CompetitorAnalysis[];
  summary: string;
  onNewAnalysis: () => void;
}

export default function AnalysisResults({ competitors, summary, onNewAnalysis }: AnalysisResultsProps) {
  const [selectedCompetitor, setSelectedCompetitor] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'strengths' | 'weaknesses' | 'opportunities' | 'social'>('overview');

  const handleExportPDF = async () => {
    try {
      // This would typically call the PDF export API
      toast.success('PDF export feature coming soon!');
    } catch (error) {
      toast.error('Failed to export PDF');
    }
  };

  const getInsightIcon = (category: string) => {
    switch (category.toLowerCase()) {
      case 'seo': return TrendingUp;
      case 'marketing': return Target;
      case 'product': return Award;
      case 'customer service': return Users;
      case 'customer experience': return Star;
      default: return BarChart3;
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'text-green-400';
    if (confidence >= 0.6) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getSentimentString = (sentiment: { positive: number; negative: number; neutral: number } | string): string => {
    if (typeof sentiment === 'string') {
      return sentiment;
    }

    // Find the dominant sentiment
    const { positive, negative, neutral } = sentiment;
    if (positive > negative && positive > neutral) return 'positive';
    if (negative > positive && negative > neutral) return 'negative';
    return 'neutral';
  };

  const getSentimentColor = (sentiment: { positive: number; negative: number; neutral: number } | string) => {
    const sentimentString = getSentimentString(sentiment);
    switch (sentimentString) {
      case 'positive': return 'text-green-400';
      case 'neutral': return 'text-yellow-400';
      case 'negative': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-4xl font-bold text-white mb-2">Analysis Results</h2>
          <p className="text-gray-300">Comprehensive competitor analysis for {competitors.length} competitors</p>
        </div>

        <div className="flex items-center space-x-4">
          <button
            onClick={handleExportPDF}
            className="flex items-center space-x-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all duration-200"
          >
            <Download className="w-5 h-5" />
            <span>Export PDF</span>
          </button>

          <button
            onClick={onNewAnalysis}
            className="flex items-center space-x-2 bg-gradient-to-r from-green-600 to-blue-600 text-white px-6 py-3 rounded-lg hover:from-green-700 hover:to-blue-700 transition-all duration-200"
          >
            <Plus className="w-5 h-5" />
            <span>New Analysis</span>
          </button>
        </div>
      </div>

      {/* Executive Summary */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 mb-8"
      >
        <h3 className="text-2xl font-semibold text-white mb-4 flex items-center">
          <BarChart3 className="w-6 h-6 mr-2" />
          Executive Summary
        </h3>
        <p className="text-gray-300 text-lg leading-relaxed">{summary}</p>
      </motion.div>

      {/* Competitor Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6 mb-8">
        {competitors.map((competitor, index) => (
          <motion.div
            key={competitor.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`bg-white/10 backdrop-blur-lg rounded-xl p-6 border transition-all duration-300 cursor-pointer ${selectedCompetitor === competitor.id
              ? 'border-blue-500 bg-blue-500/20'
              : 'border-white/20 hover:border-white/40'
              }`}
            onClick={() => setSelectedCompetitor(selectedCompetitor === competitor.id ? null : competitor.id)}
          >
            {/* Competitor Header */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h4 className="text-xl font-semibold text-white mb-1">{competitor.companyName}</h4>
                <a
                  href={competitor.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-400 hover:text-blue-300 text-sm flex items-center"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Globe className="w-4 h-4 mr-1" />
                  {new URL(competitor.url).hostname}
                  <ExternalLink className="w-3 h-3 ml-1" />
                </a>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-400">{competitor.seoMetrics.domainAuthority}</div>
                <div className="text-xs text-gray-400">Domain Authority</div>
              </div>
              <div className="text-center">
                <div className={`text-2xl font-bold ${getSentimentColor(competitor.reviewSummary.sentiment)}`}>
                  {competitor.reviewSummary.averageRating.toFixed(1)}
                </div>
                <div className="text-xs text-gray-400">Avg Rating</div>
              </div>
            </div>

            {/* Insights Summary */}
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-green-500/20 rounded-lg p-2">
                <div className="text-lg font-bold text-green-400">{competitor.strengths.length}</div>
                <div className="text-xs text-gray-300">Strengths</div>
              </div>
              <div className="bg-red-500/20 rounded-lg p-2">
                <div className="text-lg font-bold text-red-400">{competitor.weaknesses.length}</div>
                <div className="text-xs text-gray-300">Weaknesses</div>
              </div>
              <div className="bg-yellow-500/20 rounded-lg p-2">
                <div className="text-lg font-bold text-yellow-400">{competitor.opportunities.length}</div>
                <div className="text-xs text-gray-300">Opportunities</div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Detailed Analysis */}
      {selectedCompetitor && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 overflow-hidden"
        >
          {(() => {
            const competitor = competitors.find(c => c.id === selectedCompetitor);
            if (!competitor) return null;

            return (
              <>
                {/* Detailed Header */}
                <div className="p-6 border-b border-white/20">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-2xl font-bold text-white mb-2">{competitor.companyName}</h3>
                      <div className="flex items-center space-x-6 text-sm text-gray-300">
                        <span>DA: {competitor.seoMetrics.domainAuthority}</span>
                        <span>Rating: {competitor.reviewSummary.averageRating}/5</span>
                        <span>Reviews: {competitor.reviewSummary.totalReviews}</span>
                        <span>Keywords: {competitor.seoMetrics.keywords.length}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-white/20">
                  {[
                    { id: 'overview', label: 'Overview', icon: BarChart3 },
                    { id: 'social', label: 'Social Media', icon: Share2 },
                    { id: 'strengths', label: 'Strengths', icon: TrendingUp },
                    { id: 'weaknesses', label: 'Weaknesses', icon: TrendingDown },
                    { id: 'opportunities', label: 'Opportunities', icon: Target }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as any)}
                      className={`flex items-center space-x-2 px-6 py-4 transition-all duration-200 ${activeTab === tab.id
                        ? 'bg-blue-500/20 text-blue-400 border-b-2 border-blue-500'
                        : 'text-gray-400 hover:text-white hover:bg-white/5'
                        }`}
                    >
                      <tab.icon className="w-4 h-4" />
                      <span>{tab.label}</span>
                    </button>
                  ))}
                </div>

                {/* Tab Content */}
                <div className="p-6">
                  {activeTab === 'social' && competitor.socialMediaAnalysis && (
                    <SocialMediaAnalysisComponent 
                      analysis={competitor.socialMediaAnalysis}
                      companyName={competitor.companyName}
                    />
                  )}

                  {activeTab === 'social' && !competitor.socialMediaAnalysis && (
                    <div className="text-center py-8">
                      <Share2 className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                      <h3 className="text-lg font-medium text-white mb-2">
                        Social Media Analysis Not Available
                      </h3>
                      <p className="text-gray-400">
                        Social media intelligence data is not available for this competitor.
                      </p>
                    </div>
                  )}

                  {activeTab === 'overview' && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {/* SEO Metrics */}
                      <div className="bg-white/5 rounded-lg p-4">
                        <h4 className="text-lg font-semibold text-white mb-3 flex items-center">
                          <TrendingUp className="w-5 h-5 mr-2" />
                          SEO Metrics
                        </h4>
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span className="text-gray-300">Domain Authority</span>
                            <span className="text-white font-semibold">{competitor.seoMetrics.domainAuthority}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-300">Backlinks</span>
                            <span className="text-white font-semibold">{competitor.seoMetrics.backlinks.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-300">Organic Traffic</span>
                            <span className="text-white font-semibold">{competitor.seoMetrics.organicTraffic.toLocaleString()}</span>
                          </div>
                        </div>
                        <div className="mt-3">
                          <span className="text-gray-300 text-sm">Top Keywords:</span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {competitor.seoMetrics.keywords.slice(0, 5).map((keyword, i) => (
                              <span key={i} className="bg-blue-500/20 text-blue-300 px-2 py-1 rounded text-xs">
                                {keyword}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Review Summary */}
                      <div className="bg-white/5 rounded-lg p-4">
                        <h4 className="text-lg font-semibold text-white mb-3 flex items-center">
                          <Star className="w-5 h-5 mr-2" />
                          Customer Reviews
                        </h4>
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span className="text-gray-300">Average Rating</span>
                            <span className={`font-semibold ${getSentimentColor(competitor.reviewSummary.sentiment)}`}>
                              {competitor.reviewSummary.averageRating}/5
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-300">Total Reviews</span>
                            <span className="text-white font-semibold">{competitor.reviewSummary.totalReviews}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-300">Sentiment</span>
                            <span className={`font-semibold capitalize ${getSentimentColor(competitor.reviewSummary.sentiment)}`}>
                              {getSentimentString(competitor.reviewSummary.sentiment)}
                            </span>
                          </div>
                        </div>
                        <div className="mt-3">
                          <span className="text-gray-300 text-sm">Common Themes:</span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {competitor.reviewSummary.commonTopics?.slice(0, 4).map((theme, i) => (
                              <span key={i} className="bg-purple-500/20 text-purple-300 px-2 py-1 rounded text-xs">
                                {theme.topic}
                              </span>
                            )) || []}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {(activeTab === 'strengths' || activeTab === 'weaknesses' || activeTab === 'opportunities') && (
                    <div className="space-y-4">
                      {(() => {
                        let insights: Insight[] = [];
                        let title = '';
                        let icon = BarChart3;
                        let colorClass = '';

                        switch (activeTab) {
                          case 'strengths':
                            insights = competitor.strengths;
                            title = 'Strengths';
                            icon = TrendingUp;
                            colorClass = 'text-green-400';
                            break;
                          case 'weaknesses':
                            insights = competitor.weaknesses;
                            title = 'Weaknesses';
                            icon = TrendingDown;
                            colorClass = 'text-red-400';
                            break;
                          case 'opportunities':
                            insights = competitor.opportunities;
                            title = 'Opportunities';
                            icon = Target;
                            colorClass = 'text-yellow-400';
                            break;
                        }

                        return (
                          <>
                            <h4 className={`text-xl font-semibold mb-4 flex items-center ${colorClass}`}>
                              {React.createElement(icon, { className: "w-5 h-5 mr-2" })}
                              {title} ({insights.length})
                            </h4>
                            {insights.length === 0 ? (
                              <div className="text-center py-8 text-gray-400">
                                No {title.toLowerCase()} identified
                              </div>
                            ) : (
                              insights.map((insight, i) => {
                                const IconComponent = getInsightIcon(insight.category);
                                return (
                                  <motion.div
                                    key={i}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.1 }}
                                    className="bg-white/5 rounded-lg p-4 border border-white/10"
                                  >
                                    <div className="flex items-start space-x-3">
                                      <div className={`p-2 rounded-lg ${activeTab === 'strengths' ? 'bg-green-500/20' :
                                        activeTab === 'weaknesses' ? 'bg-red-500/20' :
                                          'bg-yellow-500/20'
                                        }`}>
                                        <IconComponent className={`w-4 h-4 ${colorClass}`} />
                                      </div>
                                      <div className="flex-1">
                                        <div className="flex items-center justify-between mb-2">
                                          <span className="text-sm font-medium text-gray-300 bg-white/10 px-2 py-1 rounded">
                                            {insight.category}
                                          </span>
                                          <span className={`text-sm font-medium ${getConfidenceColor(insight.confidence)}`}>
                                            {Math.round(insight.confidence * 100)}% confidence
                                          </span>
                                        </div>
                                        <p className="text-white mb-2">{insight.description}</p>
                                        <div className="flex flex-wrap gap-1">
                                          {insight.sources.map((source, j) => (
                                            <span key={j} className="text-xs bg-gray-500/20 text-gray-300 px-2 py-1 rounded">
                                              {source}
                                            </span>
                                          ))}
                                        </div>
                                      </div>
                                    </div>
                                  </motion.div>
                                );
                              })
                            )}
                          </>
                        );
                      })()}
                    </div>
                  )}
                </div>
              </>
            );
          })()}
        </motion.div>
      )}
    </div>
  );
}