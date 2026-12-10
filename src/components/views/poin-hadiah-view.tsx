'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Award, Clock, MapPin, QrCode, Utensils } from 'lucide-react';
import type { VoucherRow } from '@/lib/types';
import { BADGE_TIERS, getBadgeTierInfo } from '@/lib/badges';
import { SITE } from '@/lib/site-config';
import { formatDateLong } from '@/lib/format';
import { InfoMain, InfoPageHeader } from '../info-page';
import { ShellBadge } from '../svg/shell-badge';
import { VoucherModal, type VoucherModalState } from '../voucher-modal';
import { useToast, useUser } from '../providers';

const COST = SITE.voucherCostPoints;

export function PoinHadiahView({ vouchers }: { vouchers: VoucherRow[] }) {
  const user = useUser();
  const router = useRouter();
  const toast = useToast();
  const [modal, setModal] = useState<VoucherModalState>(null);

  const points = user?.points ?? 0;
  const capped = Math.min(COST, points);
  const pct = Math.round((capped / COST) * 100);
  const info = getBadgeTierInfo(points);
  const ready = !!user && points >= COST;
  const remaining = COST - points;

  function onCardAction() {
    if (!user) return router.push('/login?redirect=/poin-hadiah');
    if (ready) return setModal({ mode: 'confirm' });
    router.push('/katalog');
    toast(`Bantu temukan barang di Katalog untuk meraih +${SITE.pointsPerReturn} Poin Amanah!`);
  }

  const steps = [
    { n: 1, color: 'bg-cyanBrand', title: 'Laporkan Penemuan', text: <>Temukan barang di Kampus 1 atau Kampus 2, lalu buat laporan <strong>Saya Menemukan</strong> lengkap dengan foto umum dan catatan ciri rahasia.</> },
    { n: 2, color: 'bg-cyanBrand', title: 'Verifikasi Pemilik Sah', text: <>Pemilik barang mengajukan klaim dengan menjawab <strong>ciri rahasia</strong> barang atau berkoordinasi lewat ruang <strong>Chat Real-Time</strong>.</> },
    { n: 3, color: 'bg-coralBrand-orange', title: `Terima +${SITE.pointsPerReturn} Poin Amanah`, text: <>Setelah barang diserahkan dan laporan ditandai <strong>SELESAI</strong>, sistem otomatis menambahkan <strong>+{SITE.pointsPerReturn} Poin</strong> ke akun penolong.</> },
    { n: 4, color: 'bg-emerald-600', title: 'Tukar Voucher Makan 10K', text: <>Saat saldo mencapai <strong>{COST} Poin</strong>, klaim kode QR <strong>Voucher Makan Rp {SITE.voucherValueRupiah.toLocaleString('id-ID')}</strong> untuk ditunjukkan ke kasir kantin kampus.</> },
  ];

  return (
    <InfoMain>
      <InfoPageHeader crumb="Poin & Hadiah" title="Poin Amanah & Hadiah Kampus" />

      {/* Ringkasan saldo */}
      <div className="bg-navyBanner rounded-2xl p-6 text-white relative overflow-hidden border border-white/10">
        <div className="pointer-events-none absolute -right-10 -bottom-10 w-64 h-64 rounded-full bg-[#26D6E8]/15 blur-2xl" />
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-7 space-y-2.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[#26D6E8] text-[10.5px] font-extrabold uppercase tracking-wider">
              <Award className="w-3.5 h-3.5" />
              Program Apresiasi Kejujuran SIKERANG
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold leading-snug">
              Setiap Barang yang Anda Bantu Kembalikan Bernilai <span className="text-[#26D6E8]">+{SITE.pointsPerReturn} Poin Amanah</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Kumpulkan hingga <strong className="text-white">{COST} Poin</strong> (setara {COST / SITE.pointsPerReturn} kali pengembalian barang terverifikasi) untuk membuka seluruh tingkatan Lencana Kerang Kipas dan
              menukarkannya dengan <strong className="text-white">Voucher Makan Rp {SITE.voucherValueRupiah.toLocaleString('id-ID')}</strong> di Kantin Kampus 1 &amp; Kampus 2.
            </p>
          </div>

          <div className="lg:col-span-5 bg-white/10 rounded-2xl border border-white/15 p-4 space-y-3">
            {user ? (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-200">Saldo Poin Anda</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#26D6E8]/20 text-[#67F3FF] text-[10.5px] font-extrabold">{info.activeTitle}</span>
                </div>
                <div className="flex items-baseline justify-between">
                  <p className="text-3xl font-extrabold text-white tabular-nums">{points} poin</p>
                  <span className="font-mono text-xs font-bold text-[#26D6E8] tabular-nums">{capped} / {COST}</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-white/15 overflow-hidden" role="progressbar" aria-valuenow={capped} aria-valuemin={0} aria-valuemax={COST}>
                  <div style={{ width: `${pct}%` }} className="h-full rounded-full bg-gradient-to-r from-[#26D6E8] to-emerald-400 transition-all duration-300" />
                </div>
                <div className="pt-1 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-200">
                    {ready ? 'Target 200 poin tercapai! Voucher siap diklaim.' : `Kurang ${remaining} poin (${Math.ceil(remaining / SITE.pointsPerReturn)} pertolongan lagi)`}
                  </span>
                  {ready && (
                    <button type="button" onClick={() => setModal({ mode: 'confirm' })} className="px-3.5 py-1.5 rounded-lg bg-[#26D6E8] hover:bg-cyan-300 text-slate-950 font-extrabold text-xs cursor-pointer shrink-0">Klaim Voucher 10K</button>
                  )}
                </div>
              </>
            ) : (
              <div className="space-y-3 text-center">
                <p className="text-sm font-extrabold">Masuk untuk melihat saldo poin Anda</p>
                <div className="flex justify-center gap-2">
                  <Link prefetch={true} href="/login?redirect=/poin-hadiah" className="px-4 py-2 rounded-xl bg-[#26D6E8] hover:bg-cyan-300 text-slate-950 text-xs font-extrabold cursor-pointer">Masuk</Link>
                  <Link prefetch={true} href="/register?redirect=/poin-hadiah" className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold cursor-pointer">Daftar</Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Alur 4 langkah */}
      <section className="bg-white rounded-2xl border border-cardBorder p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="text-base sm:text-lg font-extrabold text-slate-900">Alur Mendapatkan Poin &amp; Menukar Hadiah</h2>
          <p className="text-xs text-slate-600 mt-0.5">Sistem dirancang adil, transparan, dan terverifikasi agar poin hanya diberikan pada pengembalian barang yang sah.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {steps.map((s) => (
            <div key={s.n} className="rounded-2xl border border-cardBorder bg-slate-50 p-4 space-y-2">
              <div className={`w-8 h-8 rounded-xl ${s.color} text-white font-extrabold text-xs flex items-center justify-center`}>{s.n}</div>
              <h3 className="text-sm font-extrabold text-slate-900">{s.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Hadiah + lencana */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-5 bg-white rounded-2xl border border-cardBorder overflow-hidden">
          <div className="bg-cyanBrand-header px-5 py-3 flex items-center justify-between">
            <span className="text-xs font-extrabold text-slate-900 uppercase tracking-wide">Hadiah Penukaran Poin</span>
            <span className="px-2.5 py-0.5 rounded-full bg-white text-cyanBrand-dark text-[11px] font-extrabold">{COST} Poin</span>
          </div>
          <div className="p-5 space-y-4">
            <div className="flex items-start gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-coralBrand-soft border border-coralBrand-border text-coralBrand-orange flex items-center justify-center shrink-0"><Utensils className="w-6 h-6" /></div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900">Voucher Makan Rp {SITE.voucherValueRupiah.toLocaleString('id-ID')}</h3>
                <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">Potongan langsung sebesar Rp {SITE.voucherValueRupiah.toLocaleString('id-ID')} untuk pembelian makanan &amp; minuman di mitra kantin kampus.</p>
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 border border-cardBorder p-3.5 space-y-2 text-xs text-slate-700">
              <p className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5 text-cyanBrand-dark shrink-0" /><span><strong>Lokasi Berlaku:</strong> Kantin Kampus 1 &amp; Kantin/Koperasi Kampus 2</span></p>
              <p className="flex items-center gap-2"><QrCode className="w-3.5 h-3.5 text-cyanBrand-dark shrink-0" /><span><strong>Mekanisme:</strong> Tunjukkan QR Code unik ke petugas kasir</span></p>
              <p className="flex items-center gap-2"><Clock className="w-3.5 h-3.5 text-cyanBrand-dark shrink-0" /><span><strong>Ketentuan:</strong> Berlaku {SITE.voucherValidDays} hari &bull; 1x pemakaian per voucher</span></p>
            </div>

            <button
              type="button"
              onClick={onCardAction}
              className={`w-full py-2.5 rounded-xl text-white font-extrabold text-xs sm:text-sm transition-colors cursor-pointer ${ready ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-cyanBrand hover:bg-cyanBrand-dark'}`}
            >
              {!user ? 'Masuk untuk Mulai Mengumpulkan Poin' : ready ? 'Klaim Voucher Makan Rp 10.000 Sekarang' : `Kumpulkan ${remaining} Poin Lagi untuk Klaim`}
            </button>

            {vouchers.length > 0 && (
              <div className="pt-2 border-t border-slate-100 space-y-2">
                <p className="text-xs font-extrabold text-slate-900">Voucher Aktif / Riwayat Penukaran Anda</p>
                <div className="space-y-2">
                  {vouchers.map((v) => {
                    const used = v.status === 'TERPAKAI';
                    return (
                      <div key={v.id} className="rounded-xl border border-cardBorder bg-slate-50 p-2.5 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-mono text-xs font-extrabold text-slate-900 truncate">{v.code}</p>
                          <p className="text-[10.5px] text-slate-500">{formatDateLong(v.created_at)}</p>
                        </div>
                        <button type="button" onClick={() => setModal({ mode: 'qr', voucher: v })} className={`px-3 py-1 rounded-lg ${used ? 'bg-slate-200 text-slate-700' : 'bg-cyanBrand text-white'} text-[11px] font-bold cursor-pointer shrink-0`}>
                          {used ? 'Terpakai' : 'Buka QR'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white rounded-2xl border border-cardBorder p-5 space-y-4">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">4 Tingkatan Lencana Kerang Kipas</h2>
            <p className="text-xs text-slate-600 mt-0.5">Setiap pencapaian poin membuka lencana kehormatan baru pada Kartu Anggota SIKERANG Anda.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {BADGE_TIERS.map((t) => {
              const unlocked = points >= t.min;
              const current = !info.isStarter && info.tier.id === t.id;
              return (
                <div key={t.id} className={`rounded-2xl p-4 flex items-start gap-3 ${current ? 'border-2 border-cyanBrand bg-cyanBrand-soft/30' : 'border border-cardBorder bg-slate-50/70'}`}>
                  <div className="shrink-0"><ShellBadge tier={t} locked={!unlocked} className="w-12 h-11" /></div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <h3 className="text-xs sm:text-sm font-extrabold text-slate-900 truncate">{t.title}</h3>
                      <span className={`px-2 py-0.5 rounded-full text-[9.5px] font-extrabold ${unlocked ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}>{unlocked ? 'TERBUKA' : 'TERKUNCI'}</span>
                    </div>
                    <p className="text-[11px] font-bold text-cyanBrand-dark">{t.rangeLabel} &bull; {t.colorName}</p>
                    <p className="text-[11px] text-slate-600 leading-relaxed">{t.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <VoucherModal state={modal} onClose={() => setModal(null)} />
    </InfoMain>
  );
}
