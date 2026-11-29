import api from './axios';

export const listCourses = (params) => api.get('/courses', { params }).then((r) => r.data);
export const listMyCourses = () => api.get('/courses/my-courses').then((r) => r.data);
export const getCourseDetail = (courseId) => api.get(`/courses/${courseId}`).then((r) => r.data);

export const createCourse = (formData) =>
  api
    .post('/courses', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    .then((r) => r.data);

export const updateCourse = (courseId, formData) =>
  api
    .patch(`/courses/${courseId}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    .then((r) => r.data);

export const updateCourseStatus = (courseId, status) =>
  api.patch(`/courses/${courseId}/status`, { status }).then((r) => r.data);

export const deleteCourse = (courseId) => api.delete(`/courses/${courseId}`).then((r) => r.data);
