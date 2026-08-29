import request from '../request';

export const getGrades = (params) => request.get('/grades', { params });
export const createGrade = (data) => request.post('/grades', data);
export const updateGrade = (id, data) => request.put(`/grades/${id}`, data);
export const deleteGrade = (id) => request.delete(`/grades/${id}`);
export const deleteAllGrades = () => request.delete('/grades/all');
export const getGpaSummary = () => request.get('/grades/gpa-summary');
