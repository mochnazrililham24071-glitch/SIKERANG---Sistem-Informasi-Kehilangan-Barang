import { createClient } from '@/lib/supabase/client';

/** Kompres gambar di browser (sisi terpanjang ≤ maxDim, JPEG) sebelum diunggah. */
export async function compressImage(file: File, maxDim = 1280, quality = 0.8): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas tidak tersedia');
  ctx.fillStyle = '#FFFFFF'; // PNG transparan → latar putih
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close?.();

  let q = quality;
  let blob: Blob | null = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', q));
  while (blob && blob.size > 1.8 * 1024 * 1024 && q > 0.4) {
    q -= 0.15;
    blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', q));
  }
  if (!blob) throw new Error('Gagal mengompresi gambar');
  return blob;
}

const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];
export function validateImageFile(file: File, allowWebp: boolean): string | null {
  const ok = allowWebp ? ALLOWED : ALLOWED.slice(0, 2);
  if (!ok.includes(file.type)) return allowWebp ? 'Format harus JPG, PNG, atau WebP.' : 'Format harus JPG atau PNG.';
  if (file.size > 15 * 1024 * 1024) return 'Ukuran foto terlalu besar (maks. 15 MB sebelum dikompresi).';
  return null;
}

/** Kompres lalu unggah ke bucket Supabase Storage pada folder milik pengguna; mengembalikan URL publik. */
export async function uploadImage(bucket: 'barang-photos' | 'avatars', file: File, userId: string, opts?: { maxDim?: number; fixedName?: string }) {
  const supabase = createClient();
  const blob = await compressImage(file, opts?.maxDim ?? 1280);
  const name = opts?.fixedName ?? `${crypto.randomUUID()}.jpg`;
  const path = `${userId}/${name}`;
  const { error } = await supabase.storage.from(bucket).upload(path, blob, { contentType: 'image/jpeg', cacheControl: '3600', upsert: true });
  if (error) throw new Error(error.message);
  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
}
