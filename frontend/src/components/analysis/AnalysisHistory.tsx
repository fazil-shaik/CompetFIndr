'use client';

import { motion } from 'framer-motion';
import { Calendar, Globe, Eye, Download, RefreshCw, Clock, CheckCircle, XCircle } from 'lucide-react';
import { AnalysisHistory as AnalysisHistoryType } from '../../types';

interface AnalysisHistoryProps {
  analyses: AnalysisHistoryType[];
  onViewAnalysis: (analysisId: string) => void;
  onRefresh: () => void;
}

export default function AnalysisHistory({ analyses, onViewAnalysis, onRefresh }: AnalysisHistoryProps) {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-400" />;
      case 'processing':
        return <Clock className="w-5 h-5 text-yellow-400" />;
      case 'failed':
        return <XCircle className="w-5 h-5 text-red-400" />;
      default:
        return <Clock className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-green-400';
      case 'processing':
        return 'text-yellow-400';
      case 'failed':
        return 'text-red-400';
      default:
        return 'text-gray-400';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (analyses.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center py-16"
      >
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-12 border border-white/20 max-w-md mx-auto">
          <div className="w-16 h-16 bg-gray-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <Calendar className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">No Analysis History</h3>
          <p className="text-gray-300 mb-6">
            You haven't run any competitor analyses yet. Start your first analysis to see results here.
          </p>
          <button
            onClick={onRefresh}
            className="flex items-center space-x-2 bg-gradient-to-r from-green-600 to-blue-600 text-white px-6 py-3 rounded-lg hover:from-green-700 hover:to-blue-700 transition-all duration-200 mx-auto"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Refresh</span>
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-2xl font-semibold text-white">Your Analyses</h3>
          <p className="text-gray-300">{analyses.length} total analyses</p>
        </div>
        <button
          onClick={onRefresh}
          className="flex items-center space-x-2 text-gray-300 hover:text-white transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Analysis List */}
      <div className="space-y-4">
        {analyses.map((analysis, index) => (
          <motion.div
            key={analysis.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20 hover:bg-white/15 transition-all duration-300"
          >
            <div className="flex items-center justify-between">
              <div className="flex-1">
                {/* Status and Date */}
                <div className="flex items-center space-x-3 mb-3">
                  {getStatusIcon(analysis.status)}
                  <span className={`font-medium capitalize ${getStatusColor(analysis.status)}`}>
                    {analysis.status}
                  </span>
                  <span className="text-gray-400">•</span>
                  <span className="text-gray-300 text-sm">
                    {formatDate(analysis.createdAt.toString())}
                  </span>
                </div>

                {/* Competitor URLs */}
                <div className="mb-3">
                  <h4 className="text-white font-medium mb-2">
                    Analyzed {analysis.competitorUrls.length} competitor{analysis.competitorUrls.length !== 1 ? 's' : ''}:
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {analysis.competitorUrls.slice(0, 3).map((url, i) => (
                      <div key={i} className="flex items-center space-x-1 bg-white/10 rounded-lg px-3 py-1">
                        <Globe className="w-3 h-3 text-gray-400" />
                        <span className="text-sm text-gray-300">
                          {new URL(url).hostname}
                        </span>
                      </div>
                    ))}
                    {analysis.competitorUrls.length > 3 && (
                      <div className="flex items-center space-x-1 bg-white/10 rounded-lg px-3 py-1">
                        <span className="text-sm text-gray-300">
                          +{analysis.competitorUrls.length - 3} more
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center space-x-3">
                {analysis.status === 'completed' && (
                  <>
                    <button
                      onClick={() => onViewAnalysis(analysis.id)}
                      className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                      <span>View</span>
                    </button>
                    {analysis.reportUrl && (
                      <button className="flex items-center space-x-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors">
                        <Download className="w-4 h-4" />
                        <span>Export</span>
                      </button>
                    )}
                  </>
                )}
                
                {analysis.status === 'processing' && (
                  <button
                    onClick={() => onViewAnalysis(analysis.id)}
                    className="flex items-center space-x-2 bg-yellow-600 text-white px-4 py-2 rounded-lg hover:bg-yellow-700 transition-colors"
                  >
                    <Clock className="w-4 h-4" />
                    <span>Check Progress</span>
                  </button>
                )}

                {analysis.status === 'failed' && (
                  <div className="text-red-400 text-sm">
                    Analysis failed
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}