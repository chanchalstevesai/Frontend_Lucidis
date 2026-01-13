import axios from 'axios';

const api = axios.create({
  baseURL: 'https://bubblier-confiscable-janey.ngrok-free.dev/api/v1',
  timeout: 10000,
});

api.interceptors.request.use(config => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 401 error aaye (token expire/invalid) to auto logout
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken');
      window.location.href = '/login'; // force redirect
    }
    return Promise.reject(error);
  }
);

export default api;