export const dynamic = 'force-dynamic';
import { verifyAdmin, forbidden } from '@/lib/auth';
import { ServiceError } from '@/services/auth.service';
import { uploadCarouselImage, deleteCarouselImage } from '@/services/settings.service';

// POST /api/settings/carousel-image
export async function POST(request) {
  const admin = verifyAdmin(request);
  if (!admin) return forbidden('Akses ditolak, hanya untuk admin.');

  try {
    const formData = await request.formData();
    const result = await uploadCarouselImage(formData.get('slide'), formData.get('image'));
    return Response.json(result);
  } catch (err) {
    if (err instanceof ServiceError) {
      return Response.json({ message: err.message }, { status: err.status });
    }
    console.error('[carousel-image POST]', err);
    return Response.json({ message: 'Gagal mengunggah gambar: ' + err.message }, { status: 500 });
  }
}

// DELETE /api/settings/carousel-image?slide=N
export async function DELETE(request) {
  const admin = verifyAdmin(request);
  if (!admin) return forbidden('Akses ditolak, hanya untuk admin.');

  try {
    const { searchParams } = new URL(request.url);
    const result = await deleteCarouselImage(searchParams.get('slide'));
    return Response.json(result);
  } catch (err) {
    if (err instanceof ServiceError) {
      return Response.json({ message: err.message }, { status: err.status });
    }
    console.error('[carousel-image DELETE]', err);
    return Response.json({ message: 'Gagal menghapus gambar: ' + err.message }, { status: 500 });
  }
}
