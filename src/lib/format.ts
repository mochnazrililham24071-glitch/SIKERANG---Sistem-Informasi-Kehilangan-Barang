const TZ = 'Asia/Jakarta';

function parts(iso: string, opts: Intl.DateTimeFormatOptions) {
  const out: Record<string, string> = {};
  for (const p of new Intl.DateTimeFormat('id-ID', { timeZone: TZ, ...opts }).formatToParts(new Date(iso))) {
    out[p.type] = p.value;
  }
  return out;
}

/** "05 Des 2026" */
export function formatDateShort(iso: string): string {
  const p = parts(iso, { day: '2-digit', month: 'short', year: 'numeric' });
  return `${p.day} ${p.month} ${p.year}`;
}

/** "05 Desember 2026, 15:20 WIB" */
export function formatDateTimeFull(iso: string): string {
  const p = parts(iso, { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false });
  return `${p.day} ${p.month} ${p.year}, ${p.hour}:${p.minute} WIB`;
}

/** "13 Desember 2026" */
export function formatDateLong(iso: string): string {
  const p = parts(iso, { day: 'numeric', month: 'long', year: 'numeric' });
  return `${p.day} ${p.month} ${p.year}`;
}

export function formatTimeHM(iso: string): string {
  const p = parts(iso, { hour: '2-digit', minute: '2-digit', hour12: false });
  return `${p.hour}:${p.minute}`;
}

/** Nilai awal <input type="datetime-local"> (waktu lokal perangkat) */
export function nowForDatetimeLocal(): string {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}

/** 08xx → 628xx untuk tautan wa.me */
export function toWhatsAppNumber(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('62')) return digits;
  if (digits.startsWith('0')) return '62' + digits.slice(1);
  return digits;
}

export function initialOf(name: string): string {
  return (name || 'M').trim().charAt(0).toUpperCase() || 'M';
}

/** Hanya izinkan redirect internal (cegah open-redirect) */
export function safeRedirect(path: string | null | undefined, fallback = '/'): string {
  if (!path) return fallback;
  if (!path.startsWith('/') || path.startsWith('//') || path.startsWith('/\\')) return fallback;
  return path;
}
