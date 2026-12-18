import api from './api';

export const analyticsService = {
  async getOverview() {
    const { data } = await api.get('/analytics/overview');
    return data.data;
  },
  async getProductivity() {
    const { data } = await api.get('/analytics/productivity');
    return data.data;
  },
  async getDistribution() {
    const { data } = await api.get('/analytics/distribution');
    return data.data;
  },
};
