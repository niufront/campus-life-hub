import request from '../request';

export const getNoteFolders = () => request.get('/notes/folders');
export const createNoteFolder = (data) => request.post('/notes/folders', data);
export const updateNoteFolder = (id, data) => request.put(`/notes/folders/${id}`, data);
export const deleteNoteFolder = (id) => request.delete(`/notes/folders/${id}`);
export const getNotes = (params) => request.get('/notes', { params });
export const getNoteById = (id) => request.get(`/notes/${id}`);
export const createNote = (data) => request.post('/notes', data);
export const updateNote = (id, data) => request.put(`/notes/${id}`, data);
export const deleteNote = (id) => request.delete(`/notes/${id}`);
export const deleteAllNotes = () => request.delete('/notes/all');
