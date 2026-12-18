export const dynamic = 'force-dynamic';
import { verifyAdmin, forbidden } from '@/lib/auth';
import { ServiceError } from '@/services/auth.service';
import { listEvents, createEvent } from '@/services/events.service';

// GET /api/events?page=1&limit=9
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const pageParam = searchParams.get('page');
    const limit = parseInt(searchParams.get('limit'), 10) || 9;
    const events = await listEvents({
      page: pageParam ? parseInt(pageParam, 10) || 1 : null,
      limit,
    });
    return Response.json(events);
  } catch (err) {
    console.error(err);
    return Response.json({ message: 'Gagal mengambil daftar kegiatan.' }, { status: 500 });
  }
}

// POST /api/events (admin only)
export async function POST(request) {
  const admin = verifyAdmin(request);
  if (!admin) return forbidden('Akses ditolak, hanya untuk admin.');

  try {
    const formData = await request.formData();
    const created = await createEvent({
      title: formData.get('title'),
      description: formData.get('description'),
      event_date: formData.get('event_date'),
      location: formData.get('location'),
      imageFile: formData.get('image'),
      imageUrl: formData.get('image_url'),
    });
    return Response.json(created, { status: 201 });
  } catch (err) {
    if (err instanceof ServiceError) {
      return Response.json({ message: err.message }, { status: err.status });
    }
    console.error(err);
    return Response.json({ message: 'Gagal membuat kegiatan.' }, { status: 500 });
  }
}
