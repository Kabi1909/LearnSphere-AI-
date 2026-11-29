import api from './axios';

export const listSessions = () => api.get('/ai/sessions').then((r) => r.data);
export const createSession = (payload) => api.post('/ai/sessions', payload).then((r) => r.data);
export const getSession = (sessionId) => api.get(`/ai/sessions/${sessionId}`).then((r) => r.data);
export const sendMessage = (sessionId, payload) =>
  api.post(`/ai/sessions/${sessionId}/messages`, payload).then((r) => r.data);
export const deleteSession = (sessionId) =>
  api.delete(`/ai/sessions/${sessionId}`).then((r) => r.data);
export const generateQuiz = (payload) => api.post('/ai/generate-quiz', payload).then((r) => r.data);
export const summarizeLesson = (lessonId) =>
  api.post('/ai/summarize-lesson', { lessonId }).then((r) => r.data);
