import axios from 'axios';

// Set the base URL for API calls
const getBaseURL = () => {
  // Check if we're in production
  if (import.meta.env.PROD) {
    // In production, use the environment variable or default to a production API URL
    return import.meta.env.VITE_API_URL || 'https://gradai.onrender.com';
  } else {
    // In development, use localhost
    return import.meta.env.VITE_API_URL || 'http://localhost:5000';
  }
};

axios.defaults.baseURL = getBaseURL();

// Set default headers
axios.defaults.headers.common['Content-Type'] = 'application/json';

// Add request interceptor to include auth token
axios.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor to handle auth errors
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default axios;
