import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request Interceptor
api.interceptors.request.use((config) => {
  console.log(`[Frontend] Request URL: ${config.baseURL}${config.url}`);
  if (config.data) {
    console.log(`[Frontend] Request Body:`, config.data);
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Response Interceptor
api.interceptors.response.use((response) => {
  console.log(`[Frontend] Response Status: ${response.status} ${response.statusText}`);
  console.log(`[Frontend] Response Data:`, response.data);
  return response;
}, (error) => {
  console.error(`[Frontend] Network/Response Error:`, error);
  if (error.response) {
    // The request was made and the server responded with a status code outside of 2xx
    console.error(`[Frontend] Error Data:`, error.response.data);
    
    // Normalize error object for our UI components
    const errData = error.response.data;
    const formattedError = {
      statusCode: error.response.status,
      errorType: errData?.error || errData?.detail || 'Unknown Error',
      message: errData?.message || errData?.error || error.message || 'Failed to complete request.',
      details: errData?.details || null,
      suggestedFix: error.response.status === 422 
        ? 'Ensure you are sending all required fields exactly as specified.' 
        : 'Check backend logs for internal server errors.'
    };
    return Promise.reject(formattedError);
  } else if (error.request) {
    // The request was made but no response was received
    return Promise.reject({
      statusCode: 'Network/CORS',
      errorType: 'Fetch Failed',
      message: 'Unable to reach the backend server. Connection refused.',
      suggestedFix: 'Ensure backend is running on the correct port and CORS allows the frontend origin.'
    });
  } else {
    // Something happened in setting up the request
    return Promise.reject({
      statusCode: 'Client Error',
      errorType: 'Request Setup Failed',
      message: error.message,
      suggestedFix: 'Check browser console.'
    });
  }
});

export default api;
