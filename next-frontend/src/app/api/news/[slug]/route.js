export const dynamic = 'force-dynamic';
import { verifyAdmin, forbidden } from '@/lib/auth';
import { ServiceError } from '@/services/auth.service';
import { getNewsBySlug, updateNews, deleteNews } from '@/services/news.service';
import { logAdminActivity } from '@/services/audit.service';

// GET /api/news/[slug]
export async function GET(request, { params }) {
  const { slug } = await params;
  try {
    const news = await getNewsBySlug(slug);
    return Response.json(news);
  } catch (err) {
    if (err instanceof ServiceError) {
      return Response.json({ message: err.message }, { status: err.status });
    }
    console.error(err);
    return Response.json({ message: 'Gagal mengambil detail berita.' }, { status: 500 });
  }
}

// PUT /api/news/[slug] (admin) — [slug] sini sebenarnya id
export async function PUT(request, { params }) {
  const admin = verifyAdmin(request);
  if (!admin) return forbidden('Akses ditolak, hanya untuk admin.');

  const { slug: id } = await params;

  try {
    const formData = await request.formData();
    const updated = await updateNews(id, {
      title: formData.get('title'),
      excerpt: formData.get('excerpt'),
      content: formData.get('content'),
      category: formData.get('category'),
      imageFile: formData.get('image'),
      imageUrl: formData.get('image_url'),
    });
    await logAdminActivity({
      adminId: admin.id,
      adminUsername: admin.username,
      action: 'UPDATE_NEWS',
      targetType: 'news',
      targetId: id,
      details: updated.title,
    });
    return Response.json(updated);
  } catch (err) {
    if (err instanceof ServiceError) {
      return Response.json({ message: err.message }, { status: err.status });
    }
    console.error(err);
    return Response.json({ message: 'Gagal memperbarui berita.' }, { status: 500 });
  }
}

// DELETE /api/news/[slug] (admin)
export async function DELETE(request, { params }) {
  const admin = verifyAdmin(request);
  if (!admin) return forbidden('Akses ditolak, hanya untuk admin.');

  const { slug: id } = await params;

  try {
    const result = await deleteNews(id);
    await logAdminActivity({
      adminId: admin.id,
      adminUsername: admin.username,
      action: 'DELETE_NEWS',
      targetType: 'news',
      targetId: id,
    });
    return Response.json(result);
  } catch (err) {
    if (err instanceof ServiceError) {
      return Response.json({ message: err.message }, { status: err.status });
    }
    console.error(err);
    return Response.json({ message: 'Gagal menghapus berita.' }, { status: 500 });
  }
}
