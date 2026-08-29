import request from '../request';

export const getExpenses = (params) => request.get('/expenses', { params });
export const createExpense = (data) => request.post('/expenses', data);
export const updateExpense = (id, data) => request.put(`/expenses/${id}`, data);
export const deleteExpense = (id) => request.delete(`/expenses/${id}`);
export const deleteAllExpenses = () => request.delete('/expenses/all');
export const getExpenseStats = (params) => request.get('/expenses/stats', { params });
export const setBudget = (data) => request.post('/expenses/budget', data);
