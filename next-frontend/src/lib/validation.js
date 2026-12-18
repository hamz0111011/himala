import { z } from 'zod';

export const adminLoginSchema = z.object({
  username: z.string().trim().min(1, 'Username wajib diisi.').max(100, 'Username terlalu panjang.'),
  password: z.string().min(1, 'Password wajib diisi.').max(200, 'Password terlalu panjang.'),
});

export const memberLoginSchema = z.object({
  email: z.string().trim().email('Format email tidak valid.').max(255),
  password: z.string().min(1, 'Password wajib diisi.').max(200),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Format email tidak valid.').max(255),
});

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(1, 'Token wajib diisi.').max(255),
  password: z.string().min(6, 'Password minimal 6 karakter.').max(200),
});

export const changeAdminPasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Password saat ini wajib diisi.').max(200),
    newPassword: z.string().min(8, 'Password baru minimal 8 karakter.').max(200),
    confirmPassword: z.string().min(1, 'Konfirmasi password wajib diisi.').max(200),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Konfirmasi password baru tidak cocok.',
    path: ['confirmPassword'],
  });

export const memberRegisterSchema = z
  .object({
    full_name: z.string().trim().min(2, 'Nama lengkap minimal 2 karakter.').max(150),
    email: z.string().trim().email('Format email tidak valid.').max(255),
    phone: z.string().trim().max(30).optional().nullable(),
    region: z.string().trim().max(100).optional().nullable(),
    campus: z.string().trim().max(150).optional().nullable(),
    job_title: z.string().trim().max(100).optional().nullable(),
    password: z.string().min(6, 'Password minimal 6 karakter.').max(200),
    confirm_password: z.string().optional(),
  })
  .refine(
    (data) => data.confirm_password === undefined || data.password === data.confirm_password,
    {
      message: 'Konfirmasi password tidak cocok.',
      path: ['confirm_password'],
    }
  );

export const settingsUpdateSchema = z.record(
  z.string().min(1).max(100),
  z.union([z.string(), z.number(), z.boolean(), z.null()]).transform((v) =>
    v === null ? '' : String(v)
  )
);

/**
 * Helper validasi body JSON dengan schema Zod.
 * @returns {{ data: any, errorResponse: Response | null }}
 */
export function validateWithZod(schema, payload) {
  const parsed = schema.safeParse(payload);
  if (!parsed.success) {
    const firstMessage = parsed.error.issues[0]?.message || 'Input tidak valid.';
    return {
      data: null,
      errorResponse: Response.json({ message: firstMessage }, { status: 400 }),
    };
  }
  return { data: parsed.data, errorResponse: null };
}
