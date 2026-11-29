import api from './axios';

export const getCourseQuizzes = (courseId) =>
  api.get(`/courses/${courseId}/quizzes`).then((r) => r.data);

export const createQuiz = (courseId, payload) =>
  api.post(`/courses/${courseId}/quizzes`, payload).then((r) => r.data);

export const getQuizById = (quizId) => api.get(`/quizzes/${quizId}`).then((r) => r.data);

export const updateQuiz = (quizId, payload) =>
  api.patch(`/quizzes/${quizId}`, payload).then((r) => r.data);

export const deleteQuiz = (quizId) => api.delete(`/quizzes/${quizId}`).then((r) => r.data);

export const submitQuiz = (quizId, payload) =>
  api.post(`/quizzes/${quizId}/submit`, payload).then((r) => r.data);

export const getMyQuizAttempts = (quizId) =>
  api.get(`/quizzes/${quizId}/attempts/my`).then((r) => r.data);

export const getAllQuizAttempts = (quizId) =>
  api.get(`/quizzes/${quizId}/attempts`).then((r) => r.data);
