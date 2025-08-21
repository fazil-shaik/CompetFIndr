'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, CheckCircle, Clock, AlertCircle, Zap } from 'lucide-react';
import { analysisApi } from '../../lib/api';
import { CompetitorAnalysis } from '../../types';
import toast from 'react-hot-toast';

interface AnalysisProgressProps {
  analysisId: string;
  onComplete: (results: { competitors: CompetitorAnalysis[]; summary: string }) => void;
  onBack: () => void;
}

const progressSteps = [
  { id: 1, name: 'Validating URLs', description: 'Checking competitor websites', progress: 10 },
  { id: 2, name: 'Scraping Data', description: 'Extracting website content', progress: 40 },
  { id: 3, name: 'SEO Analysis', description: 'Analyzing search metrics', progress: 60 },
  { id: 4, name: 'Review Collection', description: 'Gathering customer feedback', progress: 80 },
  { id: 5, name: 'AI Analysis', description: 'Generating insights', progress: 95 },
  { id: 6, name: 'Complete', description: 'Analysis ready', progress: 100 }
];

export default function AnalysisProgress({ analysisId, onComplete, onBack }: AnalysisProgressProps) {
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<'processing' | 'completed' | 'failed'>('processing');
  const [currentStep, setCurrentStep] = useState(0);
  const [elapsedTime, setElapsedTime] = useState(0);

  useEffect(() => {
    const interval = setInterval(checkProgress, 2000);
    const timeInterval = setInterval(() => setElapsedTime(prev => prev + 1), 1000);

    return () => {
      clearInterval(interval);
      clearInterval(timeInterval);
    };
  }, [analysisId]);

  useEffect(() => {
    // Update current step based on progress
    const step = progressSteps.findIndex(step => progress < step.progress);
    setCurrentStep(step === -1 ? progressSteps.length - 1 : Math.max(0, step - 1));
  }, [progress]);

  const checkProgress = async () => {
    try {
      const response = await analysisApi.getAnalysisStatus(analysisId);
      setProgress(response.progress || 0);
      setStatus(response.status);

      if (response.status === 'completed' && response.competitors && response.summary) {
        onComplete({
          competitors: response.competitors,
          summary: response.summary
        });
      } else if (response.status === 'failed') {
        toast.error('Analysis failed. Please try again.');
      }
    } catch (error) {
      console.error('Error checking progress:', error);
      toast.error('Error checking analysis progress');
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <button
          onClick={onBack}
          className="flex items-center space-x-2 text-gray-300 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to New Analysis</span>
        </button>
        
        <div className="text-right">
          <div className="text-2xl font-bold text-white">{formatTime(elapsedTime)}</div>
          <div className="text-sm text-gray-300">Elapsed Time</div>
        </div>
      </div>

      {/* Progress Overview */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 mb-8"
      >
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-green-500 to-blue-500 rounded-full mb-4"
          >
            {status === 'completed' ? (
              <CheckCircle className="w-10 h-10 text-white" />
            ) : status === 'failed' ? (
              <AlertCircle className="w-10 h-10 text-white" />
            ) : (
              <Zap className="w-10 h-10 text-white" />
            )}
          </motion.div>
          
          <h2 className="text-3xl font-bold text-white mb-2">
            {status === 'completed' ? 'Analysis Complete!' : 
             status === 'failed' ? 'Analysis Failed' : 
             'Analyzing Competitors...'}
          </h2>
          
          <p className="text-gray-300 mb-6">
            {status === 'completed' ? 'Your competitor analysis is ready to view' :
             status === 'failed' ? 'Something went wrong during the analysis' :
             'Our AI is working hard to analyze your competitors'}
          </p>

          {/* Progress Bar */}
          <div className="w-full bg-white/10 rounded-full h-3 mb-4">
            <motion.div
              className="bg-gradient-to-r from-green-500 to-blue-500 h-3 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
          
          <div className="text-lg font-semibold text-white">
            {progress}% Complete
          </div>
        </div>
      </motion.div>

      {/* Progress Steps */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20"
      >
        <h3 className="text-xl font-semibold text-white mb-6">Analysis Progress</h3>
        
        <div className="space-y-4">
          {progressSteps.map((step, index) => {
            const isCompleted = progress >= step.progress;
            const isCurrent = index === currentStep && status === 'processing';
            
            return (
              <motion.div
                key={step.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`flex items-center space-x-4 p-4 rounded-lg transition-all duration-300 ${
                  isCurrent ? 'bg-blue-500/20 border border-blue-500/30' :
                  isCompleted ? 'bg-green-500/20 border border-green-500/30' :
                  'bg-white/5 border border-white/10'
                }`}
              >
                <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                  isCompleted ? 'bg-green-500' :
                  isCurrent ? 'bg-blue-500' :
                  'bg-gray-500'
                }`}>
                  {isCompleted ? (
                    <CheckCircle className="w-5 h-5 text-white" />
                  ) : isCurrent ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    >
                      <Clock className="w-5 h-5 text-white" />
                    </motion.div>
                  ) : (
                    <div className="w-3 h-3 bg-white rounded-full" />
                  )}
                </div>
                
                <div className="flex-1">
                  <div className={`font-semibold ${
                    isCompleted ? 'text-green-400' :
                    isCurrent ? 'text-blue-400' :
                    'text-gray-400'
                  }`}>
                    {step.name}
                  </div>
                  <div className="text-sm text-gray-300">
                    {step.description}
                  </div>
                </div>
                
                {isCurrent && (
                  <motion.div
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                    className="text-blue-400 text-sm font-medium"
                  >
                    In Progress...
                  </motion.div>
                )}
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* Estimated Time */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="text-center mt-8"
      >
        <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20 inline-block">
          <div className="text-sm text-gray-300 mb-1">Estimated Time Remaining</div>
          <div className="text-2xl font-bold text-white">
            {status === 'completed' ? '0:00' :
             status === 'failed' ? 'Failed' :
             progress > 0 ? `${Math.max(0, Math.ceil((120 - elapsedTime) * (100 - progress) / 100))}s` : '< 2 min'}
          </div>
        </div>
      </motion.div>
    </div>
  );
}