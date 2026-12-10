import { CheckCircle2, Clock, XCircle } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { SikerangMark } from '@/components/svg/sikerang-mark';
import { RedeemForm } from '@/components/redeem-form';
import { formatDateLong, formatDateTimeFull } from '@/lib/format';

export const metadata = { title: 'Verifikasi Voucher Kantin', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

interface VoucherInfo {
  code: string; amount: number; status: 'AKTIF' | 'TERPAKAI'; expires_at: string; redeemed_at: string | null; is_expired: boolean; owner_first_name: string;
}

export default async function VerifyVoucherPage({ params }: { params: Promise<{ code: string }> }) {
  const { code: raw } = await params;
  const code = decodeURIComponent(raw).trim().toUpperCase();

  let voucher: VoucherInfo | null = null;
  if (/^SKR-KANTIN-10K-[A-Z0-9]{3,12}$/.test(code)) {
    const supabase = await createClient();
    const { data } = await supabase.rpc('verify_voucher', { p_code: code });
    voucher = ((data as VoucherInfo[] | null) ?? [])[0] ?? null;
  }

  const state: 'valid' | 'used' | 'expired' | 'notfound' = !voucher ? 'notfound' : voucher.status === 'TERPAKAI' ? 'used' : voucher.is_expired ? 'expired' : 'valid';

  const cfg = {
    valid: { Icon: CheckCircle2, title: 'Voucher VALID', cls: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
    used: { Icon: XCircle, title: 'Voucher SUDAH DIGUNAKAN', cls: 'text-coralBrand-text bg-coralBrand-soft border-coralBrand-border' },
    expired: { Icon: Clock, title: 'Voucher KEDALUWARSA', cls: 'text-amber-800 bg-amber-50 border-amber-300' },
    notfound: { Icon: XCircle, title: 'Voucher TIDAK DITEMUKAN', cls: 'text-coralBrand-text bg-coralBrand-soft border-coralBrand-border' },
  }[state];

  return (
    <main className="min-h-screen bg-navySidebar flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-[400px] bg-white rounded-3xl shadow-2xl p-6 text-center space-y-4">
        <div className="w-[76px] h-[76px] mx-auto rounded-2xl bg-navySidebar p-2.5"><SikerangMark /></div>
        <div>
          <p className="text-[11px] font-extrabold tracking-[0.08em] uppercase text-cyanBrand-dark">Verifikasi Kasir Kantin</p>
          <h1 className="text-[20px] font-extrabold text-slate-900 mt-0.5">Voucher Makan Rp 10.000</h1>
        </div>

        <div className={`rounded-2xl border px-4 py-3.5 flex items-center justify-center gap-2.5 ${cfg.cls}`} role="status">
          <cfg.Icon className="w-5 h-5 shrink-0" />
          <span className="text-sm font-extrabold">{cfg.title}</span>
        </div>

        <p className="font-mono text-sm font-bold text-slate-900 tracking-wide bg-slate-100 rounded-xl px-4 py-2.5 break-all">{code}</p>

        {voucher && (
          <dl className="text-xs text-slate-700 space-y-1.5 text-left bg-slate-50 rounded-xl border border-cardBorder p-3.5">
            <div className="flex justify-between"><dt className="font-semibold text-slate-500">Pemilik</dt><dd className="font-bold">{voucher.owner_first_name || '—'}</dd></div>
            <div className="flex justify-between"><dt className="font-semibold text-slate-500">Nilai</dt><dd className="font-bold tabular-nums">Rp {voucher.amount.toLocaleString('id-ID')}</dd></div>
            <div className="flex justify-between"><dt className="font-semibold text-slate-500">Berlaku hingga</dt><dd className="font-bold">{formatDateLong(voucher.expires_at)}</dd></div>
            {voucher.redeemed_at && <div className="flex justify-between"><dt className="font-semibold text-slate-500">Dipakai pada</dt><dd className="font-bold">{formatDateTimeFull(voucher.redeemed_at)}</dd></div>}
          </dl>
        )}

        {state === 'valid' && <RedeemForm code={code} requiresPin={!!process.env.CASHIER_PIN} />}
        {state === 'used' && <p className="text-xs text-slate-600">Voucher hanya berlaku 1x pemakaian. Mohon tolak penggunaan ulang.</p>}
        {state === 'notfound' && <p className="text-xs text-slate-600">Kode tidak terdaftar di SIKERANG. Pastikan QR code berasal dari aplikasi resmi.</p>}
      </div>
    </main>
  );
}
