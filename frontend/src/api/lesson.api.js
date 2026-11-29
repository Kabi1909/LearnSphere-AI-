import api from './axios';

export const getCourseLessons = (courseId) =>
  api.get(`/courses/${courseId}/lessons`).then((r) => r.data);

export const getLessonById = (lessonId) =>
  api.get(`/lessons/${lessonId}`).then((r) => r.data);

export const createLesson = (courseId, formData) =>
  api
    .post(`/courses/${courseId}/lessons`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    .then((r) => r.data);

export const updateLesson = (lessonId, formData) =>
  api
    .patch(`/lessons/${lessonId}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    .then((r) => r.data);

export const reorderLessons = (courseId, lessonIds) =>
  api.patch(`/courses/${courseId}/lessons/reorder`, { lessonIds }).then((r) => r.data);

export const addMaterial = (lessonId, formData) =>
  api
    .post(`/lessons/${lessonId}/materials`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    .then((r) => r.data);

export const removeMaterial = (lessonId, materialId) =>
  api.delete(`/lessons/${lessonId}/materials/${materialId}`).then((r) => r.data);

export const deleteLesson = (lessonId) => api.delete(`/lessons/${lessonId}`).then((r) => r.data);
