// src/services/api.js - Complete API service layer for backend communication
import axios from 'axios';

const API_BASE = 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' }
});

// Auto-attach JWT token from localStorage
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle 401/403 globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const login = async (email, password, role) => {
  const res = await api.post('/auth/login', { email, password, role });
  return res.data;
};

export const registerUser = async (name, email, password, mobile, role) => {
  const res = await api.post('/auth/register', { name, email, password, mobile, role });
  return res.data;
};

// ─── Events ──────────────────────────────────────────────────────────────────
export const getEvents = async (category = 'all', status = '') => {
  const params = {};
  if (category && category !== 'all') params.category = category;
  if (status) params.status = status;
  const res = await api.get('/events', { params });
  return res.data.events;
};

export const getEvent = async (id) => {
  const res = await api.get(`/events/${id}`);
  return res.data.event;
};

export const createEvent = async (eventData) => {
  const res = await api.post('/events', eventData);
  return res.data;
};

export const updateEvent = async (id, eventData) => {
  const res = await api.put(`/events/${id}`, eventData);
  return res.data;
};

export const deleteEvent = async (id) => {
  const res = await api.delete(`/events/${id}`);
  return res.data;
};

// ─── Registrations ───────────────────────────────────────────────────────────
export const registerForEvent = async (eventId, name, mobile, email) => {
  const res = await api.post('/registrations', { eventId, name, mobile, email });
  return res.data;
};

export const getMyRegistrations = async (email) => {
  const res = await api.get('/registrations/my', { params: { email } });
  return res.data.registrations;
};

export const cancelRegistration = async (registrationId) => {
  const res = await api.delete(`/registrations/${registrationId}`);
  return res.data;
};

// ─── Ratings ─────────────────────────────────────────────────────────────────
export const submitRating = async (eventId, email, eventRating, infrastructureRating, feedback) => {
  const res = await api.post('/ratings', { eventId, email, eventRating, infrastructureRating, feedback });
  return res.data;
};

export const getEventRatings = async (eventId) => {
  const res = await api.get(`/ratings/${eventId}`);
  return res.data;
};

export const checkUserRating = async (eventId, email) => {
  const res = await api.get(`/ratings/check/${eventId}`, { params: { email } });
  return res.data;
};

// ─── Health ──────────────────────────────────────────────────────────────────
export const checkHealth = async () => {
  const res = await api.get('/health');
  return res.data;
};

export default api;