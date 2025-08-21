'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, Target, TrendingUp, Shield, ArrowRight, Star, Users, BarChart3 } from 'lucide-react';
import LoginForm from '../components/auth/LoginForm';
import RegisterForm from '../components/auth/RegisterForm';
import Dashboard from '../components/dashboard/Dashboard';
import { auth } from '../lib/auth';
import { User } from '../types';
import { Toaster } from 'react-hot-toast';

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [authMode, setAuthMode] = useState<'login' | 'register' | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const currentUser = await auth.getCurrentUser();
      setUser(currentUser);
    } catch (error) {
      console.error('Auth check error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAuthSuccess = async () => {
    await checkAuthStatus();
    setAuthMode(null);
  };

  const handleLogout = () => {
    auth.logout();
    setUser(null);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-900 via-gray-900 to-blue-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-white"></div>
      </div>
    );
  }

  if (user) {
    return <Dashboard user={user} onLogout={handleLogout} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 via-gray-900 to-blue-900 relative overflow-hidden">
      <Toaster position="top-right" />
      
      {/* Animated background elements */}
      <div className="absolute inset-0">
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, 180, 360],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "linear"
          }}
          className="absolute top-1/4 left-1/4 w-64 h-64 bg-blue-500/10 rounded-full blur-xl"
        />
        <motion.div
          animate={{
            scale: [1.2, 1, 1.2],
            rotate: [360, 180, 0],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: "linear"
          }}
          className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-green-500/10 rounded-full blur-xl"
        />
        <motion.div
          animate={{
            scale: [1, 1.5, 1],
            rotate: [0, -180, -360],
          }}
          transition={{
            duration: 30,
            repeat: Infinity,
            ease: "linear"
          }}
          className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-gray-500/5 rounded-full blur-xl"
        />
      </div>

      <div className="relative z-10">
        <AnimatePresence mode="wait">
          {authMode === 'login' && (
            <div className="min-h-screen flex items-center justify-center p-4">
              <LoginForm
                onSuccess={handleAuthSuccess}
                onSwitchToRegister={() => setAuthMode('register')}
              />
            </div>
          )}

          {authMode === 'register' && (
            <div className="min-h-screen flex items-center justify-center p-4">
              <RegisterForm
                onSuccess={handleAuthSuccess}
                onSwitchToLogin={() => setAuthMode('login')}
              />
            </div>
          )}

          {!authMode && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
            >
              {/* Header */}
              <header className="container mx-auto px-6 py-8">
                <nav className="flex items-center justify-between">
                  <motion.div
                    initial={{ x: -50, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ duration: 0.6 }}
                    className="flex items-center space-x-2"
                  >
                    <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-blue-500 rounded-lg flex items-center justify-center">
                      <Zap className="w-6 h-6 text-white" />
                    </div>
                    <span className="text-2xl font-bold text-white">CompeteAI</span>
                  </motion.div>

                  <motion.div
                    initial={{ x: 50, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ duration: 0.6 }}
                    className="flex items-center space-x-4"
                  >
                    <button
                      onClick={() => setAuthMode('login')}
                      className="text-white hover:text-gray-300 transition-colors"
                    >
                      Sign In
                    </button>
                    <button
                      onClick={() => setAuthMode('register')}
                      className="bg-gradient-to-r from-green-600 to-blue-600 text-white px-6 py-2 rounded-lg hover:from-green-700 hover:to-blue-700 transition-all duration-200"
                    >
                      Get Started
                    </button>
                  </motion.div>
                </nav>
              </header>

              {/* Hero Section */}
              <section className="container mx-auto px-6 py-20 text-center">
                <motion.div
                  initial={{ y: 50, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.8 }}
                >
                  <h1 className="text-6xl md:text-7xl font-bold text-white mb-6 leading-tight">
                    AI-Powered
                    <br />
                    <span className="bg-gradient-to-r from-green-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                      Competitor Analysis
                    </span>
                  </h1>
                  <p className="text-xl text-gray-300 mb-8 max-w-3xl mx-auto leading-relaxed">
                    Uncover your competitors' strengths, weaknesses, and opportunities with AI-driven insights. 
                    Get comprehensive reports in under 2 minutes.
                  </p>
                </motion.div>

                <motion.div
                  initial={{ y: 30, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.8, delay: 0.2 }}
                  className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6 mb-16"
                >
                  <button
                    onClick={() => setAuthMode('register')}
                    className="group bg-gradient-to-r from-green-600 to-blue-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:from-green-700 hover:to-blue-700 transition-all duration-200 flex items-center space-x-2 shadow-2xl"
                  >
                    <span>Start Free Analysis</span>
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </button>
                  <button
                    onClick={() => setAuthMode('login')}
                    className="text-white border-2 border-white/30 px-8 py-4 rounded-xl text-lg font-semibold hover:bg-white/10 transition-all duration-200"
                  >
                    Watch Demo
                  </button>
                </motion.div>

                {/* Stats */}
                <motion.div
                  initial={{ y: 30, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.8, delay: 0.4 }}
                  className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto"
                >
                  <div className="text-center">
                    <div className="text-4xl font-bold text-green-400 mb-2">2 min</div>
                    <div className="text-gray-300">Analysis Time</div>
                  </div>
                  <div className="text-center">
                    <div className="text-4xl font-bold text-blue-400 mb-2">5</div>
                    <div className="text-gray-300">Competitors Max</div>
                  </div>
                  <div className="text-center">
                    <div className="text-4xl font-bold text-purple-400 mb-2">100+</div>
                    <div className="text-gray-300">Data Points</div>
                  </div>
                </motion.div>
              </section>

              {/* Features Section */}
              <section className="container mx-auto px-6 py-20">
                <motion.div
                  initial={{ y: 50, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.8 }}
                  className="text-center mb-16"
                >
                  <h2 className="text-4xl font-bold text-white mb-4">
                    Everything You Need to Outcompete
                  </h2>
                  <p className="text-xl text-gray-300 max-w-2xl mx-auto">
                    Our AI analyzes websites, SEO data, reviews, and market positioning to give you actionable insights
                  </p>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                  {[
                    {
                      icon: Target,
                      title: 'SWOT Analysis',
                      description: 'AI-powered strengths, weaknesses, opportunities, and threats analysis',
                      color: 'from-green-500 to-green-600'
                    },
                    {
                      icon: TrendingUp,
                      title: 'SEO Insights',
                      description: 'Domain authority, keywords, backlinks, and organic traffic analysis',
                      color: 'from-blue-500 to-blue-600'
                    },
                    {
                      icon: Star,
                      title: 'Review Analysis',
                      description: 'Customer sentiment and satisfaction analysis from multiple sources',
                      color: 'from-purple-500 to-purple-600'
                    },
                    {
                      icon: BarChart3,
                      title: 'Export Reports',
                      description: 'Professional PDF reports ready to share with your team',
                      color: 'from-gray-500 to-gray-600'
                    }
                  ].map((feature, index) => (
                    <motion.div
                      key={feature.title}
                      initial={{ y: 50, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ duration: 0.6, delay: index * 0.1 }}
                      className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 hover:bg-white/15 transition-all duration-300"
                    >
                      <div className={`w-12 h-12 bg-gradient-to-r ${feature.color} rounded-lg flex items-center justify-center mb-4`}>
                        <feature.icon className="w-6 h-6 text-white" />
                      </div>
                      <h3 className="text-xl font-semibold text-white mb-2">{feature.title}</h3>
                      <p className="text-gray-300">{feature.description}</p>
                    </motion.div>
                  ))}
                </div>
              </section>

              {/* CTA Section */}
              <section className="container mx-auto px-6 py-20 text-center">
                <motion.div
                  initial={{ y: 50, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.8 }}
                  className="bg-white/10 backdrop-blur-lg rounded-3xl p-12 border border-white/20"
                >
                  <h2 className="text-4xl font-bold text-white mb-4">
                    Ready to Dominate Your Market?
                  </h2>
                  <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
                    Join thousands of businesses using AI-powered competitive intelligence to stay ahead
                  </p>
                  <button
                    onClick={() => setAuthMode('register')}
                    className="bg-gradient-to-r from-green-600 to-blue-600 text-white px-10 py-4 rounded-xl text-xl font-semibold hover:from-green-700 hover:to-blue-700 transition-all duration-200 shadow-2xl"
                  >
                    Start Your Free Analysis
                  </button>
                </motion.div>
              </section>

              {/* Footer */}
              <footer className="container mx-auto px-6 py-8 border-t border-white/10">
                <div className="text-center text-gray-400">
                  <p>&copy; 2024 CompeteAI. All rights reserved.</p>
                </div>
              </footer>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}