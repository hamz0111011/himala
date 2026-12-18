import { AuthProvider } from '@/context/AuthContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import './globals.css';

export const metadata = {
  title: {
    default: 'HIMALA — Himpunan Mahasiswa Langkat',
    template: '%s | HIMALA — Himpunan Mahasiswa Langkat',
  },
  description:
    'Website resmi Himpunan Mahasiswa Langkat (HIMALA): informasi organisasi, berita, kegiatan, struktur pengurus, sebaran wilayah, dan portal keanggotaan.',
  keywords: ['HIMALA', 'Himpunan Mahasiswa Langkat', 'Organisasi Mahasiswa', 'Langkat'],
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    siteName: 'HIMALA — Himpunan Mahasiswa Langkat',
    title: 'HIMALA — Himpunan Mahasiswa Langkat',
    description:
      'Wadah perjuangan, intelektualitas, dan aksi nyata Himpunan Mahasiswa Langkat.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>
        <AuthProvider>
          <Navbar />
          <main style={{ minHeight: '80vh' }}>
            {children}
          </main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
