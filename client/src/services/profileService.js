import api from './api';

export const profileService = {
  async getProfile() {
    const { data } = await api.get('/profile');
    return data.data;
  },
  async updateProfile(payload) {
    const { data } = await api.put('/profile', payload);
    return data.data.user;
  },
  async changePassword(payload) {
    const { data } = await api.put('/profile/password', payload);
    return data;
  },
};
