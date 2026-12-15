import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
});

api.interceptors.request.use((config) => {
  const adminToken = localStorage.getItem('admin_token');
  // member_token sekarang di sessionStorage (hilang saat tab ditutup)
  const memberToken = sessionStorage.getItem('member_token');

  // Jika ada flag 'X-Use-Member-Token', paksa pakai memberToken
  // (digunakan saat member melakukan POST dari dashboard-anggota)
  const forceMemberToken = config.headers && config.headers['X-Use-Member-Token'];
  if (forceMemberToken) {
    delete config.headers['X-Use-Member-Token'];
    if (memberToken) {
      config.headers.Authorization = `Bearer ${memberToken}`;
    }
    return config;
  }

  // Route khusus member — selalu pakai memberToken
  const isMemberRoute =
    config.url === '/members/me';

  // Route publik — tidak perlu token sama sekali
  const isPublicRoute =
    config.url === '/auth/member-login' ||
    (config.url === '/members' && config.method === 'post') ||
    config.url?.startsWith('/auth/forgot-password') ||
    config.url?.startsWith('/auth/reset-password');

  if (isPublicRoute) {
    delete config.headers.Authorization;
  } else if (isMemberRoute && memberToken) {
    config.headers.Authorization = `Bearer ${memberToken}`;
  } else if (isMemberRoute) {
    // Tidak ada memberToken, tidak kirim header apapun
    delete config.headers.Authorization;
  } else if (adminToken) {
    // Route lain (admin routes), pakai adminToken
    config.headers.Authorization = `Bearer ${adminToken}`;
  } else if (memberToken) {
    config.headers.Authorization = `Bearer ${memberToken}`;
  }

  return config;
});

export default api;
