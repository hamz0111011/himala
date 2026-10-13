'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { admin } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    if (!admin && !token) {
      router.replace('/admin/login');
    } else {
      setLoading(false);
    }
  }, [admin, router]);

  if (loading) return <div style={{ padding: '100px', textAlign: 'center' }}>Memuat...</div>;

  return children;
}
