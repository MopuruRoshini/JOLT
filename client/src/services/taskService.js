import api from './api';

export const taskService = {
  async list(params = {}) {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== '' && v !== 'All')
    );
    const { data } = await api.get('/tasks', { params: cleanParams });
    return data.data;
  },
  async getById(id) {
    const { data } = await api.get(`/tasks/${id}`);
    return data.data.task;
  },
  async create(payload) {
    const { data } = await api.post('/tasks', payload);
    return data.data.task;
  },
  async update(id, payload) {
    const { data } = await api.put(`/tasks/${id}`, payload);
    return data.data.task;
  },
  async updateStatus(id, payload) {
    const { data } = await api.patch(`/tasks/${id}/status`, payload);
    return data.data.task;
  },
  async remove(id) {
    const { data } = await api.delete(`/tasks/${id}`);
    return data.data;
  },
};
