import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auth
export const register = (data: { name: string; email: string; password: string }) =>
  api.post('/auth/register', data);

export const login = (data: { email: string; password: string }) =>
  api.post('/auth/login', data);

// Children
export const getChildren = () => api.get('/children');

export const getChild = (childId: string) => api.get(`/children/${childId}`);

export const addChild = (data: {
  name: string;
  dob: string;
  grade: string;
  gender?: string;
  school_name?: string;
  school_type?: string;
  country?: string;
}) => api.post('/children', data);

export const addAcademicRecord = (
  childId: string,
  data: {
    subject: string;
    score: number;
    max_score?: number;
    term?: string;
    year: number;
    record_type?: string;
  }
) => api.post(`/children/${childId}/records`, data);

export const getAcademicRecords = (childId: string) =>
  api.get(`/children/${childId}/records`);

export const addActivity = (
  childId: string,
  data: {
    category: string;
    name: string;
    proficiency_level?: string;
    years_active?: number;
    is_current?: boolean;
  }
) => api.post(`/children/${childId}/activities`, data);

export const getActivities = (childId: string) =>
  api.get(`/children/${childId}/activities`);

// Assessment
export const generateAssessment = (childId: string) =>
  api.post(`/assessment/${childId}/generate`);

export const getLatestAssessment = (childId: string) =>
  api.get(`/assessment/${childId}`);

export const addAchievement = (
  childId: string,
  data: { title: string; year?: number; category?: string; description?: string }
) => api.post(`/children/${childId}/achievements`, data);

export const getAchievements = (childId: string) =>
  api.get(`/children/${childId}/achievements`);

export const getAssessmentHistory = (childId: string) =>
  api.get(`/assessment/${childId}/history`);

export default api;
