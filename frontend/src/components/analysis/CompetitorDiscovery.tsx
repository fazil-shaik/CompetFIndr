'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { 
  Search, 
  Globe, 
  TrendingUp, 
  Users, 
  ExternalLink,
  Plus,
  X,
  Loader2
} from 'lucide-react';

interface CompetitorSuggestion {
  domain: string;
  url: string;
  name: string;
  description: string;
  relevanceScore: number;
  industry: string;
  estimatedTraffic: number;
}

interface CompetitorDiscoveryProps {
  onCompetitorsSelected: (competitors: string[]) => void;
}

export default function CompetitorDiscovery({ onCompetitorsSelected }: CompetitorDiscoveryProps) {
  const [industry, setIndustry] = useState('');
  const [keywords, setKeywords] = useState<string[]>(['']);
  const [location, setLocation] = useState('United States');
  const [loading, setLoading] = useState(false);
  const [competitors, setCompetitors] = useState<CompetitorSuggestion[]>([]);
  const [selectedCompetitors, setSelectedCompetitors] = useState<Set<string>>(new Set());

  const addKeywordField = () => {
    if (keywords.length < 10) {
      setKeywords([...keywords, '']);
    }
  };

  const removeKeywordField = (index: number) => {
    if (keywords.length > 1) {
      setKeywords(keywords.filter((_, i) => i !== index));
    }
  };

  const updateKeyword = (index: number, value: string) => {
    const newKeywords = [...keywords];
    newKeywords[index] = value;
    setKeywords(newKeywords);
  };

  const discoverCompetitors = async () => {
    if (!industry.trim()) {
      toast.error('Please enter an industry');
      return;
    }

    const validKeywords = keywords.filter(k => k.trim());
    if (validKeywords.length === 0) {
      toast.error('Please enter at least one keyword');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/analysis/discover-competitors', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          industry: industry.trim(),
          keywords: validKeywords,
          location
        })
      });

      if (response.ok) {
        const data = await response.json();
        setCompetitors(data.competitors);
        toast.success(`Found ${data.competitors.length} potential competitors`);
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to discover competitors');
      }
    } catch (error) {
      console.error('Error discovering competitors:', error);
      toast.error('Failed to discover competitors');
    } finally {
      setLoading(false);
    }
  };

  const toggleCompetitorSelection = (domain: string) => {
    const newSelected = new Set(selectedCompetitors);
    if (newSelected.has(domain)) {
      newSelected.delete(domain);
    } else {
      if (newSelected.size < 5) {
        newSelected.add(domain);
      } else {
        toast.error('You can select up to 5 competitors for analysis');
        return;
      }
    }
    setSelectedCompetitors(newSelected);
  };

  const startAnalysis = () => {
    if (selectedCompetitors.size === 0) {
      toast.error('Please select at least one competitor');
      return;
    }

    const selectedUrls = competitors
      .filter(comp => selectedCompetitors.has(comp.domain))
      .map(comp => comp.url);
    
    onCompetitorsSelected(selectedUrls);
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 shadow-2xl border border-white/20"
      >
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2 mb-2">
            <Search className="h-6 w-6" />
            Discover Competitors
          </h2>
          <p className="text-gray-300">
            Use AI-powered search to find your competitors automatically
          </p>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-200 mb-2">Industry *</label>
            <input
              type="text"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              placeholder="e.g., SaaS, E-commerce, Digital Marketing"
              className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-200 mb-2">Keywords *</label>
            <div className="space-y-3">
              {keywords.map((keyword, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    type="text"
                    value={keyword}
                    onChange={(e) => updateKeyword(index, e.target.value)}
                    placeholder={`Keyword ${index + 1}`}
                    className="flex-1 px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  {keywords.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeKeywordField(index)}
                      className="px-3 py-3 bg-red-600/20 border border-red-500/30 rounded-lg text-red-400 hover:bg-red-600/30 transition-colors"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
              {keywords.length < 10 && (
                <button
                  type="button"
                  onClick={addKeywordField}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600/20 border border-blue-500/30 rounded-lg text-blue-400 hover:bg-blue-600/30 transition-colors"
                >
                  <Plus className="h-4 w-4" />
                  Add Keyword
                </button>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-200 mb-2">Location</label>
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="United States">United States</option>
              <option value="United Kingdom">United Kingdom</option>
              <option value="Canada">Canada</option>
              <option value="Australia">Australia</option>
              <option value="Germany">Germany</option>
              <option value="France">France</option>
              <option value="global">Global</option>
            </select>
          </div>

          <button 
            onClick={discoverCompetitors} 
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-lg shadow-lg hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-transparent disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Search className="h-5 w-5" />
            )}
            {loading ? 'Discovering...' : 'Discover Competitors'}
          </button>
        </div>
      </motion.div>

      {competitors.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 shadow-2xl border border-white/20"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold text-white">
              Discovered Competitors ({competitors.length})
            </h3>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
              selectedCompetitors.size > 0 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-600 text-gray-200'
            }`}>
              {selectedCompetitors.size}/5 selected
            </span>
          </div>
          
          <p className="text-gray-300 mb-6">
            Select up to 5 competitors to analyze
          </p>

          <div className="grid gap-4 mb-6">
            {competitors.map((competitor) => (
              <motion.div
                key={competitor.domain}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
                className={`p-6 rounded-lg cursor-pointer transition-all ${
                  selectedCompetitors.has(competitor.domain)
                    ? 'bg-blue-600/20 border border-blue-500/50'
                    : 'bg-white/5 border border-white/10 hover:border-white/20'
                }`}
                onClick={() => toggleCompetitorSelection(competitor.domain)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <h4 className="font-semibold text-white text-lg">{competitor.name}</h4>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        competitor.relevanceScore > 70 
                          ? 'bg-green-600/20 text-green-400 border border-green-500/30'
                          : competitor.relevanceScore > 50
                          ? 'bg-yellow-600/20 text-yellow-400 border border-yellow-500/30'
                          : 'bg-gray-600/20 text-gray-400 border border-gray-500/30'
                      }`}>
                        Score: {competitor.relevanceScore}
                      </span>
                    </div>
                    
                    <p className="text-gray-300 mb-4">{competitor.description}</p>
                    
                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-400">
                      <span className="flex items-center gap-1">
                        <Globe className="h-4 w-4" />
                        {competitor.domain}
                      </span>
                      <span className="flex items-center gap-1">
                        <TrendingUp className="h-4 w-4" />
                        ~{competitor.estimatedTraffic.toLocaleString()} visits/month
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="h-4 w-4" />
                        {competitor.industry}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 ml-4">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        window.open(competitor.url, '_blank');
                      }}
                      className="p-2 bg-white/10 border border-white/20 rounded-lg text-gray-300 hover:text-white hover:bg-white/20 transition-colors"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {selectedCompetitors.size > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="pt-6 border-t border-white/10"
            >
              <button 
                onClick={startAnalysis}
                className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-green-600 to-blue-600 text-white font-semibold rounded-lg shadow-lg hover:from-green-700 hover:to-blue-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 focus:ring-offset-transparent"
              >
                <TrendingUp className="h-5 w-5" />
                Analyze Selected Competitors ({selectedCompetitors.size})
              </button>
            </motion.div>
          )}
        </motion.div>
      )}
    </div>
  );
}