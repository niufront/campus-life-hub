import request from '../request';

export const getCourses = (params) => request.get('/courses', { params });
export const createCourse = (data) => request.post('/courses', data);
export const updateCourse = (id, data) => request.put(`/courses/${id}`, data);
export const deleteCourse = (id) => request.delete(`/courses/${id}`);
export const deleteAllCourses = (params) => request.delete('/courses/all', { params });
export const getSemesters = () => request.get('/courses/semesters');
export const createSemester = (data) => request.post('/courses/semesters', data);
