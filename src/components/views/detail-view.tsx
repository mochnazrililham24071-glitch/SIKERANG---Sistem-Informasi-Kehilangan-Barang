'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { ArrowLeft, BadgeCheck, Calendar, Check, MapPin, MessageCircle, ShieldAlert, Trash2, X } from 'lucide-react';
import type { ClaimRow, PublicItem } from '@/lib/types';
import { CAMPUS_LABEL } from '@/lib/constants';
import { formatDateTimeFull, toWhatsAppNumber } from '@/lib/format';
import { approveClaimAction, rejectClaimAction, submitClaimAction } from '@/actions/claims';
import { startConversationAction } from '@/actions/chat';
import { deleteItemAction } from '@/actions/items';
import { ItemThumb, TypeBadge, FieldError, inputClass } from '../ui';
import { useToast, useUser } from '../providers';

interface Props {
  item: PublicItem;
  isReporter: boolean;
  secretHint: string | null;
  claims: ClaimRow[];
  conversations: { id: string; inquirerName: string }[];
  myClaim: { id: string; status: string; created_at: string } | null;
}

export function DetailView({ item, isReporter, secretHint, claims, conversations, myClaim }: Props) {
  const user = useUser();
  const router = useRouter();
  const pathname = usePathname();
  const toast = useToast();
  const [pending, startTransition] = useTransition();

  const [secret, setSecret] = useState('');
  const [wa, setWa] = useState(user?.phone ?? '');
  const [errors, setErrors] = useState<Record<string, string[] | undefined>>({});
  const [formError, setFormError] = useState('');

  const loginUrl = `/login?redirect=${encodeURIComponent(pathname)}`;
  const finished = item.status === 'SELESAI';
  const isLostReport = item.type === 'kehilangan';
  const reporterName = item.reporter?.full_name ?? 'Pelapor';

  function submitClaim(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return router.push(loginUrl);
    setErrors({});
    setFormError('');
    startTransition(async () => {
      const r = await submitClaimAction({ item_id: item.id, secret_answer: secret, contact_whatsapp: wa });
      if (r.ok) {
        toast(r.message ?? 'Pengajuan klaim terkirim!');
        router.refresh();
      } else {
        setErrors(r.fieldErrors ?? {});
        setFormError(r.error);
      }
    });
  }

  function openChat() {
    if (!user) return router.push(loginUrl);
    startTransition(async () => {
      const r = await startConversationAction(item.id);
      if (r.ok) router.push(`/chat/${r.id}`);
      else toast(r.error);
    });
  }

  function decide(kind: 'approve' | 'reject', claimId: string) {
    if (kind === 'approve' && !window.confirm('Setujui klaim ini dan tandai laporan SELESAI? Tindakan ini tidak dapat dibatalkan.')) return;
    startTransition(async () => {
      const r = await (kind === 'approve' ? approveClaimAction(claimId) : rejectClaimAction(claimId));
      toast(r.ok ? (r.message ?? 'Berhasil') : r.error);
      if (r.ok) router.refresh();
    });
  }

  function removeItem() {
    if (!window.confirm('Hapus laporan ini beserta seluruh klaim & percakapannya?')) return;
    startTransition(async () => {
      const r = await deleteItemAction(item.id);
      if (r.ok) {
        toast('Laporan dihapus');
        router.push('/aktivitas');
      } else toast(r.error);
    });
  }

  return (
    <main className="app-view flex-1 w-full max-w-[1220px] mx-auto px-5 sm:px-8 py-6 pb-32 lg:pb-10 space-y-4">
      <div className="space-y-2.5">
        <div className="text-sm sm:text-base font-medium text-slate-500">
          <Link prefetch={true} href="/katalog" className="hover:text-slate-800 cursor-pointer">Katalog Barang</Link>
          <span className="mx-1.5">/</span>
          <span className="font-extrabold text-slate-900">Detail Barang</span>
        </div>
        <Link prefetch={true} href="/katalog" className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-xs font-bold text-slate-800 cursor-pointer">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Katalog</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Detail barang (tanpa secret_hint) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-cardBorder p-5 space-y-4">
          <div className="w-full h-56 sm:h-64 rounded-xl overflow-hidden border border-slate-200">
            <ItemThumb item={item} />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <TypeBadge type={item.type} size="lg" />
            <span className="px-2.5 py-0.5 rounded-full bg-slate-100 border border-slate-300 text-slate-700 text-[11px] font-bold">{item.category}</span>
            {finished && <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-extrabold">SELESAI</span>}
            {item.status === 'DALAM VERIFIKASI' && <span className="px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-300 text-amber-800 text-[11px] font-extrabold">DALAM VERIFIKASI</span>}
          </div>
          <h1 className="text-[22px] font-extrabold text-slate-900 tracking-tight">{item.title}</h1>
          <div className="space-y-1.5 text-xs text-slate-700">
            <p className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" /><span>Lokasi: {CAMPUS_LABEL[item.campus].split(' (')[0]} - {item.building_zone}{item.room_detail ? ` • ${item.room_detail}` : ''}</span></p>
            <p className="flex items-center gap-2"><Calendar className="w-3.5 h-3.5 text-slate-500 shrink-0" /><span>Waktu: {formatDateTimeFull(item.incident_time)}</span></p>
            <p className="flex items-center gap-2"><BadgeCheck className="w-3.5 h-3.5 text-slate-500 shrink-0" /><span>Pelapor: {reporterName}{item.reporter?.is_verified_campus ? ' (Terverifikasi Kampus)' : ' (Terverifikasi)'}</span></p>
          </div>
          <div className="pt-2 border-t border-slate-100">
            <h2 className="text-xs font-extrabold text-slate-900 mb-1">Deskripsi &amp; Ciri Khusus</h2>
            <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">{item.public_description}</p>
            {item.public_characteristic && <p className="text-xs text-slate-700 leading-relaxed mt-1.5">Ciri khusus: {item.public_characteristic}</p>}
          </div>
        </div>

        {/* Kolom kanan */}
        {isReporter ? (
          <section className="lg:col-span-5 bg-white rounded-2xl border border-cardBorder p-5 space-y-4" aria-label="Panel verifikasi pemilik laporan">
            <div>
              <h2 className="text-[18px] font-extrabold text-slate-900">Panel Verifikasi Pelapor</h2>
              <p className="text-xs text-slate-600 mt-0.5">Bandingkan jawaban pengklaim dengan ciri rahasia asli. Hanya Anda yang dapat melihat panel ini.</p>
            </div>

            <div className="rounded-xl bg-cyanBrand-soft/70 border border-cyanBrand/30 p-3.5 text-xs text-slate-800">
              <p className="text-[11px] font-extrabold text-cyanBrand-dark uppercase mb-0.5">Ciri rahasia asli (rahasia Anda)</p>
              <p className="font-semibold">{secretHint || 'Diverifikasi langsung oleh pelapor'}</p>
            </div>

            {claims.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-4">Belum ada pengajuan klaim.</p>
            ) : (
              <ul className="space-y-3">
                {claims.map((c) => (
                  <li key={c.id} className="rounded-xl border border-cardBorder p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5 min-w-0">
                        <span className="truncate">{c.claimant?.full_name ?? 'Pengguna'}</span>
                        {c.claimant?.is_verified_campus && <BadgeCheck className="w-3.5 h-3.5 text-cyanBrand shrink-0" />}
                      </p>
                      <ClaimStatusPill status={c.status} />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      <div className="rounded-lg bg-slate-50 border border-cardBorder p-2.5">
                        <p className="text-[10px] font-extrabold uppercase text-slate-500">Jawaban pengklaim</p>
                        <p className="mt-0.5 font-semibold text-slate-900 break-words">{c.secret_answer}</p>
                      </div>
                      <div className="rounded-lg bg-cyanBrand-soft/70 border border-cyanBrand/30 p-2.5">
                        <p className="text-[10px] font-extrabold uppercase text-cyanBrand-dark">Ciri rahasia asli</p>
                        <p className="mt-0.5 font-semibold text-slate-900 break-words">{secretHint || '—'}</p>
                      </div>
                    </div>
                    <a href={`https://wa.me/${toWhatsAppNumber(c.contact_whatsapp)}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-[11px] font-bold text-cyanBrand-dark hover:underline">
                      <MessageCircle className="w-3.5 h-3.5" /> WhatsApp: {c.contact_whatsapp}
                    </a>
                    {c.status === 'MENUNGGU' && !finished && (
                      <div className="flex flex-col sm:flex-row gap-2 pt-0.5">
                        <button type="button" disabled={pending} onClick={() => decide('approve', c.id)} className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-extrabold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer">
                          <Check className="w-3.5 h-3.5" /> Setujui Klaim &amp; Tandai Selesai (+20 Poin)
                        </button>
                        <button type="button" disabled={pending} onClick={() => decide('reject', c.id)} className="py-2 px-3.5 rounded-xl bg-white border border-slate-300 hover:bg-red-50/60 disabled:opacity-60 text-red-600 font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer">
                          <X className="w-3.5 h-3.5" /> Tolak
                        </button>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}

            {conversations.length > 0 && (
              <div className="pt-3 border-t border-slate-100 space-y-1.5">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600">Percakapan ({conversations.length})</p>
                {conversations.map((c) => (
                  <Link prefetch={true} key={c.id} href={`/chat/${c.id}`} className="flex items-center justify-between rounded-xl border border-cardBorder px-3 py-2 text-xs font-bold text-slate-800 hover:border-cyanBrand/60 cursor-pointer">
                    <span className="truncate">{c.inquirerName}</span>
                    <span className="text-cyanBrand-dark">Buka chat &rarr;</span>
                  </Link>
                ))}
              </div>
            )}

            {!finished && (
              <button type="button" disabled={pending} onClick={removeItem} className="w-full py-2 rounded-xl border border-slate-300 hover:bg-red-50/60 text-red-600 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer">
                <Trash2 className="w-3.5 h-3.5" /> Hapus Laporan
              </button>
            )}
          </section>
        ) : finished ? (
          <div className="lg:col-span-5 bg-white rounded-2xl border border-cardBorder p-5 space-y-2 text-center">
            <span className="inline-flex px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-extrabold">LAPORAN SELESAI</span>
            <p className="text-xs text-slate-600">Barang ini sudah dikembalikan kepada pemiliknya. Terima kasih kepada semua yang membantu.</p>
          </div>
        ) : myClaim ? (
          <div className="lg:col-span-5 bg-white rounded-2xl border border-cardBorder p-5 space-y-3">
            <h2 className="text-[18px] font-extrabold text-slate-900">Klaim Anda</h2>
            <ClaimStatusPill status={myClaim.status} />
            <p className="text-xs text-slate-600">
              {myClaim.status === 'MENUNGGU' && 'Pelapor sedang memverifikasi jawaban Anda. Anda akan mendapat notifikasi saat ada keputusan.'}
              {myClaim.status === 'DISETUJUI' && 'Klaim disetujui. Hubungi pelapor lewat chat untuk serah-terima barang.'}
              {myClaim.status === 'DITOLAK' && 'Jawaban Anda belum cocok dengan ciri rahasia. Anda dapat menghubungi pelapor lewat chat.'}
            </p>
            <button type="button" onClick={openChat} disabled={pending} className="w-full py-2.5 rounded-xl bg-white border border-cyanBrand hover:bg-cyanBrand-soft/40 text-cyanBrand-dark font-bold text-xs sm:text-sm cursor-pointer">Hubungi Pelapor via Chat</button>
          </div>
        ) : (
          <form onSubmit={submitClaim} className="lg:col-span-5 bg-white rounded-2xl border border-cardBorder p-5 space-y-4" noValidate>
            <div>
              <h2 className="text-[18px] font-extrabold text-slate-900">{isLostReport ? 'Saya Menemukan Barang Ini' : 'Ajukan Klaim Kepemilikan'}</h2>
              <p className="text-xs text-slate-600 mt-0.5">
                {isLostReport ? 'Sebutkan ciri rahasia untuk membuktikan Anda memegang barang yang dicari pelapor.' : 'Jawab pertanyaan verifikasi untuk membuktikan barang ini milik Anda.'}
              </p>
            </div>
            <div>
              <label htmlFor="claimSecretInput" className="block text-xs font-bold text-slate-800 mb-1.5">Sebutkan ciri rahasia barang (Contoh: merek gantungan, kode kunci, atau detail spesifik lainnya)</label>
              <input id="claimSecretInput" type="text" required maxLength={300} value={secret} onChange={(e) => setSecret(e.target.value)} placeholder="Sebutkan ciri rahasia barang" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:border-cyanBrand" />
              <FieldError errors={errors.secret_answer} />
            </div>
            <div>
              <label htmlFor="claimWaInput" className="block text-xs font-bold text-slate-800 mb-1.5">Nomor WhatsApp / Kontak yang bisa dihubungi</label>
              <input id="claimWaInput" type="tel" inputMode="tel" required value={wa} onChange={(e) => setWa(e.target.value)} placeholder="08xx-xxxx-xxxx" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:border-cyanBrand" />
              <FieldError errors={errors.contact_whatsapp} />
            </div>
            <div className="rounded-xl bg-cyanBrand-soft/70 border border-cyanBrand/30 p-3.5 flex items-start gap-2.5 text-xs text-slate-800">
              <ShieldAlert className="w-4 h-4 text-cyanBrand-dark shrink-0 mt-0.5" />
              <span>Demi keamanan, detail rahasia hanya diverifikasi oleh pelapor/admin.</span>
            </div>
            {formError && <p className="text-xs font-semibold text-red-600" role="alert">{formError}</p>}
            <div className="space-y-2.5 pt-1">
              <button type="submit" disabled={pending} className="w-full py-2.5 rounded-xl bg-cyanBrand hover:bg-cyanBrand-dark disabled:opacity-60 text-white font-bold text-xs sm:text-sm transition-colors cursor-pointer">
                {pending ? 'Mengirim…' : 'Kirim Pengajuan Klaim'}
              </button>
              <button type="button" onClick={openChat} disabled={pending} className="w-full py-2.5 rounded-xl bg-white border border-cyanBrand hover:bg-cyanBrand-soft/40 text-cyanBrand-dark font-bold text-xs sm:text-sm transition-colors cursor-pointer">
                Hubungi Pelapor via Chat
              </button>
            </div>
            {!user && <p className="text-[11px] text-slate-500 text-center">Anda akan diminta masuk terlebih dahulu.</p>}
          </form>
        )}
      </div>
    </main>
  );
}

function ClaimStatusPill({ status }: { status: string }) {
  if (status === 'DISETUJUI') return <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-extrabold uppercase">DISETUJUI</span>;
  if (status === 'DITOLAK') return <span className="px-2.5 py-0.5 rounded-full bg-coralBrand-soft border border-coralBrand-border text-coralBrand-text text-[10px] font-extrabold uppercase">DITOLAK</span>;
  return <span className="px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-300 text-amber-800 text-[10px] font-extrabold uppercase">MENUNGGU</span>;
}
