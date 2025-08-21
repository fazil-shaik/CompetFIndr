'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, LogOut, Plus, History, Download, Zap, Target, TrendingUp, Star } from 'lucide-react';
import URLInputForm from '../analysis/URLInputForm';
import AnalysisResults from '../analysis/AnalysisResults';
import AnalysisProgress from '../analysis/AnalysisProgress';
import AnalysisHistory from '../analysis/AnalysisHistory';
import { User as UserType, AnalysisHistory as AnalysisHistoryType, CompetitorAnalysis } from '../../types';
import { analysisApi } from '../../lib/api';
import toast from 'react-hot-toast';

interface DashboardProps {
  user: UserType;
  onLogout: () => void;
}

type DashboardView = 'new-analysis' | 'analysis-progress' | 'analysis-results' | 'history';

export default function Dashboard({ user, onLogout }: DashboardProps) {
  const [currentView, setCurrentView] = useState<DashboardView>('new-analysis');
  const [currentAnalysisId, setCurrentAnalysisId] = useState<string | null>(null);
  const [analysisResults, setAnalysisResults] = useState<{
    competitors: CompetitorAnalysis[];
    summary: string;
  } | null>(null);
  const [analysisHistory, setAnalysisHistory] = useState<AnalysisHistoryType[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadAnalysisHistory();
  }, []);

  const loadAnalysisHistory = async () => {
    try {
      const history = await analysisApi.getAnalysisHistory();
      setAnalysisHistory(history);
    } catch (error) {
      console.error('Error loading analysis history:', error);
    }
  };

  const handleStartAnalysis = async (urls: string[]) => {
    setIsLoading(true);
    try {
      const response = await analysisApi.startAnalysis(urls);
      setCurrentAnalysisId(response.analysisId || response.id);
      setCurrentView('analysis-progress');
      toast.success('Analysis started successfully!');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to start analysis');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnalysisComplete = (results: { competitors: CompetitorAnalysis[]; summary: string }) => {
    setAnalysisResults(results);
    setCurrentView('analysis-results');
    loadAnalysisHistory(); // Refresh history
  };

  const handleViewAnalysis = (analysisId: string) => {
    setCurrentAnalysisId(analysisId);
    setCurrentView('analysis-progress');
  };

  const handleNewAnalysis = () => {
    setCurrentView('new-analysis');
    setCurrentAnalysisId(null);
    setAnalysisResults(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 via-gray-900 to-blue-900">
      {/* Header */}
      <header className="bg-white/10 backdrop-blur-lg border-b border-white/20">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-blue-500 rounded-lg flex items-center justify-center">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">CompeteAI</h1>
                <p className="text-sm text-gray-300">Welcome back, {user.email}</p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <button
                  onClick={handleNewAnalysis}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-200 ${currentView === 'new-analysis'
                    ? 'bg-green-600 text-white'
                    : 'text-gray-300 hover:text-white hover:bg-white/10'
                    }`}
                >
                  <Plus className="w-4 h-4" />
                  <span>New Analysis</span>
                </button>
                <button
                  onClick={() => setCurrentView('history')}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-200 ${currentView === 'history'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-300 hover:text-white hover:bg-white/10'
                    }`}
                >
                  <History className="w-4 h-4" />
                  <span>History</span>
                </button>
              </div>

              <div className="w-px h-6 bg-white/20"></div>

              <button
                onClick={onLogout}
                className="flex items-center space-x-2 text-gray-300 hover:text-white transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        <AnimatePresence mode="wait">
          {currentView === 'new-analysis' && (
            <motion.div
              key="new-analysis"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="text-center mb-8">
                <h2 className="text-4xl font-bold text-white mb-4">
                  Analyze Your Competitors
                </h2>
                <p className="text-xl text-gray-300">
                  Enter up to 5 competitor URLs to get AI-powered insights
                </p>
              </div>
              <URLInputForm onSubmit={handleStartAnalysis} isLoading={isLoading} />
            </motion.div>
          )}

          {currentView === 'analysis-progress' && currentAnalysisId && (
            <motion.div
              key="analysis-progress"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <AnalysisProgress
                analysisId={currentAnalysisId}
                onComplete={handleAnalysisComplete}
                onBack={handleNewAnalysis}
              />
            </motion.div>
          )}

          {currentView === 'analysis-results' && analysisResults && (
            <motion.div
              key="analysis-results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <AnalysisResults
                competitors={analysisResults.competitors}
                summary={analysisResults.summary}
                onNewAnalysis={handleNewAnalysis}
              />
            </motion.div>
          )}

          {currentView === 'history' && (
            <motion.div
              key="history"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="text-center mb-8">
                <h2 className="text-4xl font-bold text-white mb-4">
                  Analysis History
                </h2>
                <p className="text-xl text-gray-300">
                  View and manage your previous competitor analyses
                </p>
              </div>
              <AnalysisHistory
                analyses={analysisHistory}
                onViewAnalysis={handleViewAnalysis}
                onRefresh={loadAnalysisHistory}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Quick Stats */}
      {currentView === 'new-analysis' && (
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="container mx-auto px-6 py-8"
        >
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              {
                icon: Target,
                title: 'SWOT Analysis',
                description: 'AI-powered insights',
                color: 'from-green-500 to-green-600'
              },
              {
                icon: TrendingUp,
                title: 'SEO Metrics',
                description: 'Domain authority & keywords',
                color: 'from-blue-500 to-blue-600'
              },
              {
                icon: Star,
                title: 'Review Analysis',
                description: 'Customer sentiment',
                color: 'from-purple-500 to-purple-600'
              },
              {
                icon: Download,
                title: 'PDF Export',
                description: 'Professional reports',
                color: 'from-gray-500 to-gray-600'
              }
            ].map((stat, index) => (
              <motion.div
                key={stat.title}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.4 + index * 0.1 }}
                className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20"
              >
                <div className={`w-10 h-10 bg-gradient-to-r ${stat.color} rounded-lg flex items-center justify-center mb-3`}>
                  <stat.icon className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-1">{stat.title}</h3>
                <p className="text-sm text-gray-300">{stat.description}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}