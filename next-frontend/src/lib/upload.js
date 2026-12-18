import { writeFile, mkdir, unlink } from 'fs/promises';
import { existsSync } from 'fs';
import { join } from 'path';
import { ServiceError } from '@/services/auth.service';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const EXT_BY_MIME = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};
const DEFAULT_MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

function getExt(filename = '', mimeType = '') {
  if (EXT_BY_MIME[mimeType]) return EXT_BY_MIME[mimeType];
  const parts = filename.split('.');
  return parts.length > 1 ? `.${parts.pop().toLowerCase()}` : '';
}

/**
 * Validasi tipe dan ukuran file gambar.
 * @param {File} file
 * @param {number} [maxBytes]
 */
export function validateImageFile(file, maxBytes = DEFAULT_MAX_SIZE_BYTES) {
  if (!file || typeof file.arrayBuffer !== 'function' || file.size === 0) {
    throw new ServiceError('File gambar tidak valid atau kosong.', 400);
  }
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new ServiceError('Format gambar tidak didukung. Gunakan JPG, PNG, WebP, atau GIF.', 400);
  }
  if (file.size > maxBytes) {
    const maxMb = Math.round(maxBytes / (1024 * 1024));
    throw new ServiceError(`Ukuran gambar maksimal ${maxMb}MB.`, 400);
  }
}

function getSupabaseStorageConfig() {
  const rawUrl = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  const bucket = (process.env.SUPABASE_STORAGE_BUCKET || 'uploads').trim();
  if (!rawUrl || !key) return null;

  let origin;
  try {
    origin = new URL(rawUrl).origin;
  } catch {
    throw new ServiceError('Konfigurasi SUPABASE_URL tidak valid. Gunakan format https://<project-ref>.supabase.co', 500);
  }

  return { url: origin, key, bucket };
}

/**
 * Validasi dan simpan file gambar ke storage eksternal (Supabase Storage jika dikonfigurasi)
 * atau ke public/uploads/ sebagai fallback lokal.
 * @param {File} file
 * @param {string} prefix
 * @param {number} [maxBytes]
 * @returns {Promise<string>}
 */
export async function saveUploadedFile(file, prefix, maxBytes = DEFAULT_MAX_SIZE_BYTES) {
  validateImageFile(file, maxBytes);

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  const filename = `${prefix}-${Date.now()}-${Math.round(Math.random() * 1e9)}${getExt(file.name, file.type)}`;

  const storage = getSupabaseStorageConfig();
  if (storage) {
    const uploadUrl = `${storage.url}/storage/v1/object/${storage.bucket}/${filename}`;
    const res = await fetch(uploadUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${storage.key}`,
        apikey: storage.key,
        'Content-Type': file.type,
        'x-upsert': 'true',
      },
      body: buffer,
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new ServiceError(`Gagal mengunggah gambar ke storage eksternal: ${res.status} ${errText}`, 502);
    }

    return `${storage.url}/storage/v1/object/public/${storage.bucket}/${filename}`;
  }

  // Fallback lokal (development)
  const uploadDir = join(process.cwd(), 'public', 'uploads');
  await mkdir(uploadDir, { recursive: true });
  await writeFile(join(uploadDir, filename), buffer);
  return `/uploads/${filename}`;
}

/**
 * Hapus file upload dari storage eksternal atau folder lokal.
 * @param {string | null | undefined} urlPath
 * @param {string} requiredPrefix
 */
export async function deleteUploadedFile(urlPath, requiredPrefix = '/uploads/') {
  if (!urlPath) return;

  const storage = getSupabaseStorageConfig();
  const publicBase = storage ? `${storage.url}/storage/v1/object/public/${storage.bucket}/` : null;

  if (storage && publicBase && urlPath.startsWith(publicBase)) {
    const objectName = urlPath.slice(publicBase.length);
    await fetch(`${storage.url}/storage/v1/object/${storage.bucket}/${objectName}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${storage.key}`,
        apikey: storage.key,
      },
    }).catch(() => {});
    return;
  }

  if (!urlPath.startsWith(requiredPrefix)) return;
  const filePath = join(process.cwd(), 'public', urlPath);
  if (existsSync(filePath)) {
    await unlink(filePath).catch(() => {});
  }
}
