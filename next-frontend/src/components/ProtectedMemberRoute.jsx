'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function ProtectedMemberRoute({ children }) {
  const { member } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('member_token');
    if (!member && !token) {
      router.replace('/login');
    } else {
      setLoading(false);
    }
  }, [member, router]);

  if (loading) return <div style={{ padding: '100px', textAlign: 'center' }}>Memuat...</div>;

  return children;
}
