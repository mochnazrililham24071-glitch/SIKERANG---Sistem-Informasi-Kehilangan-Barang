/* eslint-disable @next/next/no-img-element */

/**
 * Logo resmi SIKERANG (emblem kerang + pin lokasi) — memakai gambar logo resmi
 * `public/logo-sikerang-emblem.png` (diambil dari LOGO_SIKERANG.jpg, latar dibuat transparan).
 * Prop `variant` dipertahankan agar semua pemanggil lama tetap kompatibel.
 */
export function SikerangMark({ className = 'w-full h-full' }: { variant?: 'glow' | 'flat'; className?: string }) {
  return (
    <img
      src="/logo-sikerang-emblem.png"
      alt="Logo SIKERANG"
      draggable={false}
      className={`${className} object-contain select-none`}
    />
  );
}
