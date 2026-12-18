export const dynamic = 'force-dynamic';
import { verifyAdmin, forbidden } from '@/lib/auth';
import { ServiceError } from '@/services/auth.service';
import { getEventBySlug, updateEvent, deleteEvent } from '@/services/events.service';

// GET /api/events/[slug]
export async function GET(request, { params }) {
  const { slug } = await params;
  try {
    const event = await getEventBySlug(slug);
    return Response.json(event);
  } catch (err) {
    if (err instanceof ServiceError) {
      return Response.json({ message: err.message }, { status: err.status });
    }
    console.error(err);
    return Response.json({ message: 'Gagal mengambil detail kegiatan.' }, { status: 500 });
  }
}

// PUT /api/events/[slug] (admin) — [slug] sini adalah id
export async function PUT(request, { params }) {
  const admin = verifyAdmin(request);
  if (!admin) return forbidden('Akses ditolak, hanya untuk admin.');

  const { slug: id } = await params;

  try {
    const formData = await request.formData();
    const updated = await updateEvent(id, {
      title: formData.get('title'),
      description: formData.get('description'),
      event_date: formData.get('event_date'),
      location: formData.get('location'),
      imageFile: formData.get('image'),
      imageUrl: formData.get('image_url'),
    });
    return Response.json(updated);
  } catch (err) {
    if (err instanceof ServiceError) {
      return Response.json({ message: err.message }, { status: err.status });
    }
    console.error(err);
    return Response.json({ message: 'Gagal memperbarui kegiatan.' }, { status: 500 });
  }
}

// DELETE /api/events/[slug] (admin)
export async function DELETE(request, { params }) {
  const admin = verifyAdmin(request);
  if (!admin) return forbidden('Akses ditolak, hanya untuk admin.');

  const { slug: id } = await params;

  try {
    const result = await deleteEvent(id);
    return Response.json(result);
  } catch (err) {
    if (err instanceof ServiceError) {
      return Response.json({ message: err.message }, { status: err.status });
    }
    console.error(err);
    return Response.json({ message: 'Gagal menghapus kegiatan.' }, { status: 500 });
  }
}
