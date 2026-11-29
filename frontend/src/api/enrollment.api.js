import api from './axios';

export const enrollInCourse = (courseId) =>
  api.post(`/enrollments/${courseId}`).then((r) => r.data);

export const getMyEnrollments = () => api.get('/enrollments/my').then((r) => r.data);

export const getCourseProgress = (courseId) =>
  api.get(`/enrollments/${courseId}/progress`).then((r) => r.data);

export const toggleLessonComplete = (courseId, lessonId, completed = true) =>
  api
    .patch(`/enrollments/${courseId}/lessons/${lessonId}/complete`, { completed })
    .then((r) => r.data);

export const getCourseStudents = (courseId) =>
  api.get(`/courses/${courseId}/students`).then((r) => r.data);
