import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 70000,
});

/**
 * Extracts a human-readable error message from an Axios error or backend ApiErrorResponse.
 */
export function extractErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return fallback;

  if (error.response?.data) {
    const data = error.response.data;
    if (typeof data.message === 'string' && data.message.trim()) {
      return data.message;
    }
    if (data.fieldErrors && typeof data.fieldErrors === 'object') {
      const firstFieldError = Object.values(data.fieldErrors)[0];
      if (firstFieldError) return String(firstFieldError);
    }
  }

  if (error.code === 'ECONNABORTED') {
    return 'The request timed out while waiting for AI processing. Please retry.';
  }

  if (error.message === 'Network Error' || !error.response) {
    return 'Unable to connect to the Spring Boot backend (port 8080). Verify the backend server is running.';
  }

  return error.message || fallback;
}

export default api;
