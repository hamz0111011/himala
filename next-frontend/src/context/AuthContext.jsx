'use client';
import { createContext, useContext, useState, useEffect } from 'react';
import api from '@/api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [member, setMember] = useState(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      // Admin: gunakan localStorage (sesi permanen)
      const savedAdmin = localStorage.getItem('admin_data');
      if (savedAdmin) setAdmin(JSON.parse(savedAdmin));

      // Migrasi: hapus data member lama dari localStorage (jika ada dari versi sebelumnya)
      localStorage.removeItem('member_token');
      localStorage.removeItem('member_data');

      // Anggota: gunakan sessionStorage (sesi hilang saat tab/browser ditutup)
      const savedMember = sessionStorage.getItem('member_data');
      if (savedMember) setMember(JSON.parse(savedMember));
    }
  }, []);

  async function login(username, password) {
    const res = await api.post('/auth/login', { username, password });
    localStorage.setItem('admin_token', res.data.token);
    localStorage.setItem('admin_data', JSON.stringify(res.data.admin));
    setAdmin(res.data.admin);
  }

  async function memberLogin(email, password) {
    const res = await api.post('/auth/member-login', { email, password });
    // Simpan di sessionStorage agar otomatis logout saat tab ditutup
    sessionStorage.setItem('member_token', res.data.token);
    sessionStorage.setItem('member_data', JSON.stringify(res.data.member));
    setMember(res.data.member);
  }

  function logout() {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_data');
    setAdmin(null);
  }

  function memberLogout() {
    sessionStorage.removeItem('member_token');
    sessionStorage.removeItem('member_data');
    setMember(null);
  }

  return (
    <AuthContext.Provider value={{ admin, login, logout, member, memberLogin, memberLogout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
