import api from './api';

export const resumeService = {
  async uploadPdf(file, onProgress) {
    const formData = new FormData();
    formData.append('file', file);

    const response = await api.post('/resume/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(percent);
        }
      },
    });
    return response.data;
  },

  async analyzeResume(payload) {
    const response = await api.post('/resume/analyze', payload);
    return response.data;
  },

  async matchJobDescription(payload) {
    const response = await api.post('/resume/match', payload);
    return response.data;
  },

  async getDashboardStats() {
    const response = await api.get('/resume/dashboard');
    return response.data;
  },

  async getHistory() {
    const response = await api.get('/resume/history');
    return response.data;
  },

  async getAnalysisById(id) {
    const response = await api.get(`/resume/${id}`);
    return response.data;
  },

  async deleteAnalysis(id) {
    const response = await api.delete(`/resume/${id}`);
    return response.data;
  },
};
