export const dynamic = 'force-dynamic';
import { verifyAdmin, forbidden } from '@/lib/auth';
import { ServiceError } from '@/services/auth.service';
import { uploadSejarahImage, deleteSejarahImage } from '@/services/settings.service';

// POST /api/settings/sejarah-image
export async function POST(request) {
  const admin = verifyAdmin(request);
  if (!admin) return forbidden('Akses ditolak, hanya untuk admin.');

  try {
    const formData = await request.formData();
    const result = await uploadSejarahImage(formData.get('image'));
    return Response.json(result);
  } catch (err) {
    if (err instanceof ServiceError) {
      return Response.json({ message: err.message }, { status: err.status });
    }
    console.error('[sejarah-image POST]', err);
    return Response.json({ message: 'Gagal mengunggah gambar: ' + err.message }, { status: 500 });
  }
}

// DELETE /api/settings/sejarah-image
export async function DELETE(request) {
  const admin = verifyAdmin(request);
  if (!admin) return forbidden('Akses ditolak, hanya untuk admin.');

  try {
    const result = await deleteSejarahImage();
    return Response.json(result);
  } catch (err) {
    console.error('[sejarah-image DELETE]', err);
    return Response.json({ message: 'Gagal menghapus gambar: ' + err.message }, { status: 500 });
  }
}
