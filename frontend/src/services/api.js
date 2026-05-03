import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
});

export const analyzeDocuments = async (file1, file2) => {
  const formData = new FormData();
  formData.append('documentA', file1);
  formData.append('documentB', file2);

  try {
    const response = await api.post('/analyze', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data.error || 'Failed to analyze documents');
    }
    throw new Error('Network error or server is down');
  }
};

export default api;
