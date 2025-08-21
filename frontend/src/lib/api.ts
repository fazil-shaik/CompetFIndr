import axios from 'axios';
import Cookies from 'js-cookie';
import { AnalysisHistory, AnalysisResponse } from '../types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = Cookies.get('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const analysisApi = {
  async startAnalysis(urls: string[]): Promise<AnalysisResponse> {
    const response = await api.post('/analysis/start', { urls });
    return response.data;
  },

  async getAnalysisStatus(analysisId: string): Promise<AnalysisResponse> {
    const response = await api.get(`/analysis/${analysisId}/status`);
    return response.data;
  },

  async getAnalysisResults(analysisId: string): Promise<AnalysisResponse> {
    const response = await api.get(`/analysis/${analysisId}/results`);
    return response.data;
  },

  async getAnalysisHistory(): Promise<AnalysisHistory[]> {
    const response = await api.get('/analysis/history');
    return response.data.analyses;
  },

  async exportReport(analysisId: string): Promise<{ downloadUrl: string; expiresAt: string }> {
    const response = await api.post(`/reports/${analysisId}/export`);
    return response.data;
  }
};