import { z } from 'zod';
import { CATEGORY_NAMES, findBuilding, isCampusEmail } from './constants';

const phoneRaw = z
  .string({ required_error: 'Nomor WhatsApp wajib diisi' })
  .transform((v) => v.replace(/[\s-]/g, ''))
  .refine((v) => /^08[1-9][0-9]{7,11}$/.test(v), 'Gunakan format nomor aktif 08xx (contoh: 081234567890)');

export const phoneSchema = phoneRaw;
export const optionalPhoneSchema = z
  .string()
  .transform((v) => v.replace(/[\s-]/g, ''))
  .refine((v) => v === '' || /^08[1-9][0-9]{7,11}$/.test(v), 'Gunakan format nomor aktif 08xx');

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Email tidak valid').refine(isCampusEmail, 'Gunakan email @mhs.uingusdur.ac.id atau @uingusdur.ac.id'),
  password: z.string().min(1, 'Password wajib diisi'),
});

export const registerSchema = z
  .object({
    full_name: z.string().trim().min(3, 'Nama lengkap minimal 3 karakter').max(80),
    nim_nip: z
      .string()
      .trim()
      .max(30, 'Maksimal 30 karakter')
      .regex(/^[0-9A-Za-z.\-\s]*$/, 'NIM/NIP hanya boleh huruf, angka, titik, dan strip')
      .optional()
      .or(z.literal('')),
    email: z.string().trim().toLowerCase().email('Email tidak valid').refine(isCampusEmail, 'Gunakan email @mhs.uingusdur.ac.id atau @uingusdur.ac.id'),
    phone: phoneRaw,
    password: z
      .string()
      .min(8, 'Password minimal 8 karakter')
      .regex(/[A-Za-z]/, 'Password harus memuat huruf')
      .regex(/[0-9]/, 'Password harus memuat angka'),
    confirm_password: z.string(),
  })
  .refine((d) => d.password === d.confirm_password, { path: ['confirm_password'], message: 'Konfirmasi password tidak sama' });

export const forgotSchema = z.object({ email: z.string().trim().toLowerCase().email('Email tidak valid').refine(isCampusEmail, 'Gunakan email kampus yang diizinkan') });

export const resetSchema = z
  .object({
    password: z.string().min(8, 'Password minimal 8 karakter').regex(/[A-Za-z]/, 'Harus memuat huruf').regex(/[0-9]/, 'Harus memuat angka'),
    confirm_password: z.string(),
  })
  .refine((d) => d.password === d.confirm_password, { path: ['confirm_password'], message: 'Konfirmasi password tidak sama' });

export const itemSchema = z
  .object({
    type: z.enum(['kehilangan', 'temuan']),
    title: z.string().trim().min(3, 'Nama barang minimal 3 karakter').max(120),
    category: z.enum(CATEGORY_NAMES, { errorMap: () => ({ message: 'Pilih kategori barang' }) }),
    public_description: z.string().trim().min(10, 'Deskripsi minimal 10 karakter').max(1000),
    public_characteristic: z.string().trim().max(200).optional().default(''),
    campus: z.enum(['Kampus 1', 'Kampus 2'], { errorMap: () => ({ message: 'Pilih kawasan kampus' }) }),
    building_zone: z.string().trim().min(1, 'Pilih gedung / zona'),
    room_detail: z.string().trim().max(160).optional().default(''),
    incident_time: z.string().refine((v) => !Number.isNaN(Date.parse(v)), 'Tanggal & waktu tidak valid'),
    secret_hint: z.string().trim().max(300).optional().default(''),
    photo_url: z.string().url().max(600).optional().or(z.literal('')).default(''),
  })
  .superRefine((d, ctx) => {
    if (!findBuilding(d.campus, d.building_zone)) {
      ctx.addIssue({ code: 'custom', path: ['building_zone'], message: 'Gedung / zona tidak sesuai dengan kawasan kampus' });
    }
    if (d.type === 'temuan' && d.secret_hint.length < 3) {
      ctx.addIssue({ code: 'custom', path: ['secret_hint'], message: 'Isi ciri rahasia agar klaim pemilik dapat diverifikasi' });
    }
    if (new Date(d.incident_time).getTime() > Date.now() + 5 * 60 * 1000) {
      ctx.addIssue({ code: 'custom', path: ['incident_time'], message: 'Waktu tidak boleh di masa depan' });
    }
  });
export type ItemInput = z.infer<typeof itemSchema>;

export const claimSchema = z.object({
  item_id: z.string().uuid(),
  secret_answer: z.string().trim().min(3, 'Jawaban minimal 3 karakter').max(300),
  contact_whatsapp: phoneRaw,
});

export const profileSchema = z.object({
  full_name: z.string().trim().min(3, 'Nama lengkap minimal 3 karakter').max(80),
  phone: optionalPhoneSchema,
});

export const messageSchema = z.string().trim().min(1).max(2000);
export const uuidSchema = z.string().uuid();
