export const dynamic = 'force-dynamic';
import pool from '@/lib/db';
import { verifyNewsManager, forbidden } from '@/lib/auth';
import { ServiceError } from '@/services/auth.service';
import { listNews, createNews } from '@/services/news.service';
import { logAdminActivity } from '@/services/audit.service';

// GET /api/news?page=1&limit=10&category=&search=
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get('page'), 10) || 1;
  const limit = parseInt(searchParams.get('limit'), 10) || 10;
  const category = searchParams.get('category');
  const search = searchParams.get('search');

  try {
    const result = await listNews({ page, limit, category, search });
    return Response.json(result);
  } catch (err) {
    console.error(err);
    return Response.json({ message: 'Gagal mengambil daftar berita.' }, { status: 500 });
  }
}

// POST /api/news — admin ATAU member pengelola berita
export async function POST(request) {
  const author = await verifyNewsManager(request, pool);
  if (!author) return forbidden('Akses ditolak. Anda bukan admin atau pengelola berita.');

  try {
    const formData = await request.formData();
    const created = await createNews({
      title: formData.get('title'),
      excerpt: formData.get('excerpt'),
      content: formData.get('content'),
      category: formData.get('category'),
      imageFile: formData.get('image'),
      imageUrl: formData.get('image_url'),
      authorName: author.name,
    });
    if (author.role === 'admin') {
      await logAdminActivity({
        adminId: author.id,
        adminUsername: author.name,
        action: 'CREATE_NEWS',
        targetType: 'news',
        targetId: created.id,
        details: created.title,
      });
    }
    return Response.json(created, { status: 201 });
  } catch (err) {
    if (err instanceof ServiceError) {
      return Response.json({ message: err.message }, { status: err.status });
    }
    console.error(err);
    return Response.json({ message: 'Gagal membuat berita.' }, { status: 500 });
  }
}
