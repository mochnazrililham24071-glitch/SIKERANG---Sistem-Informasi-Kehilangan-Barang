'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Camera, Check, Copy, Download, Gift, Info, LogOut, Map as MapIcon, Moon, Phone, ShieldCheck, Sparkles, Sun, Upload } from 'lucide-react';
import Link from 'next/link';
import type { VoucherRow } from '@/lib/types';
import { BADGE_TIERS, getBadgeTierInfo } from '@/lib/badges';
import { VOUCHER_POINTS_COST } from '@/lib/constants';
import { formatDateLong } from '@/lib/format';
import { uploadImage, validateImageFile } from '@/lib/image';
import { updateAvatarAction, updateProfileAction } from '@/actions/profile';
import { signOutAction } from '@/actions/auth';
import { CloseButton, FieldError, Modal, UserAvatar } from '../ui';
import { VoucherModal, type VoucherModalState } from '../voucher-modal';
import { ProfileShellFrame, ShellBadge } from '../svg/shell-badge';
import { useInstallPrompt } from '../use-install-prompt';
import { useTheme, useToast, useUser } from '../providers';

interface Props {
  stats: { total: number; hilang: number; temuan: number };
  vouchers: VoucherRow[];
}

export function ProfilView({ stats, vouchers }: Props) {
  const user = useUser()!;
  const router = useRouter();
  const toast = useToast();
  const { isDark, toggle } = useTheme();
  const install = useInstallPrompt();
  const avatarInput = useRef<HTMLInputElement>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [voucherModal, setVoucherModal] = useState<VoucherModalState>(null);

  const points = user.points;
  const info = getBadgeTierInfo(points);
  const capped = Math.min(200, points);
  const pct = Math.round((capped / 200) * 100);
  const ThemeIcon = isDark ? Sun : Moon;

  /* ---------- avatar ---------- */
  async function onAvatar(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    const err = validateImageFile(f, true);
    if (err) return toast(err);
    try {
      const url = await uploadImage('avatars', f, user.id, { maxDim: 512, fixedName: `avatar-${Date.now()}.jpg` });
      const r = await updateAvatarAction(url);
      if (r.ok) {
        toast('Foto profil berhasil diperbarui!');
        router.refresh();
      } else toast(r.error);
    } catch (er) {
      toast(er instanceof Error ? `Unggah gagal: ${er.message}` : 'Unggah foto gagal.');
    }
  }
  async function removeAvatar() {
    const r = await updateAvatarAction(null);
    if (r.ok) {
      toast('Foto profil dikembalikan ke inisial default');
      router.refresh();
    } else toast(r.error);
  }

  const activeShown = vouchers.filter((v) => v.status === 'AKTIF').length;

  return (
    <main className="app-view flex-1 w-full max-w-[1140px] mx-auto px-5 sm:px-8 py-6 pb-32 lg:pb-10 space-y-5">
      <h1 className="text-[26px] font-extrabold text-slate-900 tracking-tight">Profil Pengguna</h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Kolom kiri */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl border border-cardBorder p-6 text-center">
            <input ref={avatarInput} type="file" accept="image/jpeg,image/png,image/webp" onChange={onAvatar} className="hidden" aria-label="Unggah foto profil" />

            <div onClick={() => avatarInput.current?.click()} title="Klik untuk unggah foto profil" className="relative w-[108px] h-[98px] mx-auto mb-3 flex items-center justify-center group cursor-pointer">
              <ProfileShellFrame />
              <div id="profilAvatarDisplay" className="relative z-10 mt-[3px] w-[52px] h-[52px] rounded-full text-white font-extrabold text-2xl flex items-center justify-center overflow-hidden select-none">
                <UserAvatar user={user} />
              </div>
              <div className="mt-[3px] w-[52px] h-[52px] rounded-full bg-slate-950/55 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center absolute z-10 pointer-events-none">
                <Camera className="w-4 h-4" />
              </div>
              <span className="absolute bottom-0.5 left-3 z-20 w-6 h-6 rounded-full bg-cyanBrand text-white border-2 border-white flex items-center justify-center shadow-sm"><Camera className="w-3 h-3" /></span>
              <span className="absolute bottom-0.5 right-3 z-20 w-6 h-6 rounded-full bg-[#134E4A] text-white border-2 border-white flex items-center justify-center shadow-sm" title={user.isVerifiedCampus ? 'Email kampus terverifikasi' : 'Akun terverifikasi'}><Check className="w-3.5 h-3.5" /></span>
            </div>

            <button type="button" onClick={() => avatarInput.current?.click()} className="text-[11px] font-bold text-cyanBrand-dark hover:underline mb-1.5 cursor-pointer">Ganti Foto Profil</button>

            <h2 className="text-[18px] font-extrabold text-slate-900">{user.name}</h2>
            <p className="text-xs text-slate-500 mt-0.5">{user.email}</p>
            {user.isVerifiedCampus && <p className="text-[11px] font-bold text-cyanBrand-dark mt-1">✓ Email kampus terverifikasi</p>}

            <div className="mt-2.5 flex items-center justify-center gap-1.5 text-xs font-bold text-slate-700">
              <Phone className="w-3.5 h-3.5 text-teal-800" />
              <span>{user.phone || 'Belum terisi'}</span>
            </div>

            <button type="button" onClick={() => setEditOpen(true)} className="mt-4 w-full py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-xs font-extrabold text-slate-900 cursor-pointer">Ubah Profil</button>
            {user.isAdmin && <Link href="/admin" className="mt-2 w-full py-2.5 rounded-xl bg-cyanBrand hover:bg-cyanBrand-dark text-white text-xs font-extrabold inline-flex items-center justify-center gap-2"><ShieldCheck className="w-3.5 h-3.5" /> Admin</Link>}
          </div>

          <div className="bg-white rounded-2xl border border-cardBorder divide-y divide-slate-200 overflow-hidden">
            <button type="button" onClick={toggle} className="w-full px-5 py-3.5 flex items-center justify-between text-left hover:bg-slate-50 text-xs font-bold text-slate-800 cursor-pointer">
              <span className="flex items-center gap-3"><ThemeIcon className="w-4 h-4 text-cyanBrand-dark" /><span>Tampilan Layar</span></span>
              <span className="px-2.5 py-0.5 rounded-full bg-cyanBrand-soft text-cyanBrand-dark text-[11px] font-extrabold">{isDark ? 'Mode Gelap Aktif' : 'Mode Terang'}</span>
            </button>
            <Link href="/poin-hadiah" prefetch={true} className="w-full px-5 py-3.5 flex items-center gap-3 text-left hover:bg-slate-50 text-xs font-bold text-slate-800 cursor-pointer"><Gift className="w-4 h-4 text-slate-700" /><span>Poin &amp; Hadiah</span></Link>
            <Link prefetch={true} href="/peta" className="w-full px-5 py-3.5 flex items-center gap-3 text-left hover:bg-slate-50 text-xs font-bold text-slate-800 cursor-pointer"><MapIcon className="w-4 h-4 text-slate-700" /><span>Peta Kampus</span></Link>
            {install.canShow && (
              <button type="button" onClick={async () => toast((await install.prompt()) ?? 'Aplikasi dipasang ke layar utama')} className="w-full px-5 py-3.5 flex items-center gap-3 text-left hover:bg-slate-50 text-xs font-bold text-slate-800 cursor-pointer"><Download className="w-4 h-4 text-slate-700" /><span>Pasang Aplikasi di Layar Utama</span></button>
            )}
            <Link href="/tentang" prefetch={true} className="w-full px-5 py-3.5 flex items-center gap-3 text-left hover:bg-slate-50 text-xs font-bold text-slate-800 cursor-pointer"><Info className="w-4 h-4 text-slate-700" /><span>Tentang Aplikasi</span></Link>
            <Link href="/kebijakan-privasi" prefetch={true} className="w-full px-5 py-3.5 flex items-center gap-3 text-left hover:bg-slate-50 text-xs font-bold text-slate-800 cursor-pointer"><ShieldCheck className="w-4 h-4 text-slate-700" /><span>Kebijakan Privasi</span></Link>
            <form action={signOutAction}>
              <button type="submit" className="w-full px-5 py-3.5 flex items-center gap-3 text-left hover:bg-red-50/60 text-xs font-bold text-red-600 cursor-pointer"><LogOut className="w-4 h-4" /><span>Keluar</span></button>
            </form>
          </div>
        </div>

        {/* Kolom kanan */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-2xl border border-cardBorder overflow-hidden">
            <div className="bg-cyanBrand-header px-5 py-3 flex items-center justify-between text-navySidebar">
              <span className="text-xs font-extrabold">Poin &amp; Lencana Kerang Kipas</span>
              <span className="text-xs font-extrabold tabular-nums">{capped} / 200</span>
            </div>

            <div className="p-5 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="space-y-1.5">
                  <p className={`text-[32px] font-extrabold tracking-tight ${points >= 200 ? 'text-slate-900' : 'text-coralBrand'} tabular-nums leading-none`}>{points} poin</p>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-extrabold ${info.tier.pillClass}`}>{info.activeTitle} ({info.activeRange})</span>
                    <span className="text-[11px] font-semibold text-slate-500">{info.isStarter ? 'Belum terbuka • Mulai 20 poin (1 pertolongan)' : `Kerang ${info.tier.colorName}`}</span>
                  </div>
                </div>
                <div className="w-14 h-13 shrink-0 flex items-center justify-center transition-transform duration-300 hover:scale-105" title="Lencana Kerang Kipas Aktif">
                  <ShellBadge tier={info.tier} locked={info.isStarter} className="w-14 h-12" />
                </div>
              </div>

              <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden" role="progressbar" aria-valuenow={capped} aria-valuemin={0} aria-valuemax={200}>
                <div className="h-full bg-cyanBrand transition-all duration-300" style={{ width: `${pct}%` }} />
              </div>

              <div className="space-y-0.5">
                <p className="text-[11.5px] text-slate-700">{NextHint()}</p>
                <p className="text-[11px] text-slate-500">Dapatkan 20 poin setiap barang yang kamu bantu kembalikan.</p>
              </div>

              <div className="pt-3 border-t border-slate-100 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600">Tingkatan Lencana Kerang Kipas</span>
                  <Link href="/poin-hadiah" prefetch={true} className="text-[11px] font-bold text-cyanBrand-dark hover:underline cursor-pointer">Lihat Alur Poin &amp; Hadiah &rarr;</Link>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {BADGE_TIERS.map((t) => {
                    const unlocked = points >= t.min;
                    const current = !info.isStarter && info.tier.id === t.id;
                    const border = current ? 'border-2 border-cyanBrand bg-cyanBrand-soft/35' : unlocked ? 'border border-cardBorder bg-white' : 'border border-cardBorder bg-slate-50/70';
                    return (
                      <div key={t.id} className={`rounded-xl p-2.5 text-center flex flex-col items-center gap-1 ${border}`}>
                        <ShellBadge tier={t} locked={!unlocked} className="w-11 h-10" />
                        <span className="text-[11px] font-extrabold text-slate-900 leading-tight mt-0.5">{t.title}</span>
                        <span className="text-[10px] font-bold text-cyanBrand-dark tabular-nums">{t.rangeLabel}</span>
                        <span className="text-[10px] font-semibold text-slate-600 leading-tight">{t.colorName}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 space-y-2 text-xs">
                <Row label="Total Laporan" value={stats.total} />
                <Row label="Kehilangan" value={stats.hilang} />
                <Row label="Temuan" value={stats.temuan} />
                <Row label="Barang Berhasil Dikembalikan" value={user.verifiedReturns} />
              </div>
            </div>
          </div>

          {points >= VOUCHER_POINTS_COST && (
            <div className="bg-white rounded-2xl border-2 border-cyanBrand/50 p-6 text-center space-y-3.5 shadow-sm">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-extrabold uppercase tracking-wide">
                <Sparkles className="w-3.5 h-3.5" />
                <span>200 Poin Tercapai &bull; Siap Diklaim</span>
              </div>
              <div>
                <h3 className="text-[20px] font-extrabold text-slate-900">Voucher Makan Rp 10.000</h3>
                <p className="text-xs font-medium text-slate-600 mt-0.5">Berlaku di seluruh Kantin Kampus 1 &amp; Kampus 2 (Kajen / Bojong)</p>
              </div>
              <button type="button" onClick={() => setVoucherModal({ mode: 'confirm' })} className="w-full py-3 rounded-xl bg-cyanBrand hover:bg-cyanBrand-dark text-white font-extrabold text-sm transition-colors cursor-pointer">Klaim Voucher 10K</button>
            </div>
          )}

          {vouchers.length > 0 && (
            <div className="bg-white rounded-2xl border border-cardBorder p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700">Voucher Kantin Aktif / Riwayat Klaim</h3>
                <span className="px-2 py-0.5 rounded-full bg-cyanBrand-soft text-cyanBrand-dark text-[11px] font-extrabold">{activeShown} Aktif</span>
              </div>
              <div className="space-y-2.5">
                {vouchers.map((v) => {
                  const expired = v.status === 'AKTIF' && new Date(v.expires_at).getTime() < Date.now();
                  const label = v.status === 'TERPAKAI' ? 'Terpakai' : expired ? 'Kedaluwarsa' : 'Aktif (1x Pakai)';
                  return (
                    <div key={v.id} className="rounded-xl border border-cardBorder bg-slate-50 p-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold text-slate-900">Voucher Makan Rp 10.000</p>
                        <p className="font-mono text-[11px] font-bold text-cyanBrand-dark mt-0.5">{v.code}</p>
                        <p className="text-[10.5px] font-medium text-slate-600 mt-0.5">Diklaim: {formatDateLong(v.created_at)} • {label}</p>
                      </div>
                      <button type="button" onClick={() => setVoucherModal({ mode: 'qr', voucher: v })} className="px-3 py-1.5 rounded-lg bg-cyanBrand hover:bg-cyanBrand-dark text-white text-[11px] font-bold shrink-0 cursor-pointer">Lihat QR</button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {editOpen && <EditProfilModal onClose={() => setEditOpen(false)} onRemoveAvatar={removeAvatar} onPickAvatar={() => avatarInput.current?.click()} />}

      <VoucherModal state={voucherModal} onClose={() => setVoucherModal(null)} />
    </main>
  );

  function NextHint() {
    if (info.isStarter) return <>Kumpulkan <b className="text-coralBrand-orange">20–40 poin</b> (1–2 pertolongan) untuk meraih gelar <b className="text-coralBrand-orange">Penolong Pertama</b></>;
    if (info.nextTier) return <>Butuh <b className="text-cyanBrand-dark">{Math.max(20, info.nextTier.min - points)} poin</b> lagi menuju gelar <b className="text-slate-900">{info.nextTier.title}</b> ({info.nextTier.rangeLabel})</>;
    if (points < 200) return <>Gelar tertinggi <b className="text-amber-800">Duta Kejujuran</b> diraih! Butuh <b className="text-cyanBrand-dark">{200 - points} poin</b> lagi untuk klaim Voucher Makan Rp 10.000.</>;
    return <>Selamat! Gelar <b className="text-amber-800">Duta Kejujuran</b> aktif &amp; <b className="text-emerald-700">Voucher Makan Rp 10.000</b> siap diklaim.</>;
  }
}

function Row({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-slate-700 font-medium">{label}</span>
      <span className="font-extrabold text-slate-900 tabular-nums">{value}</span>
    </div>
  );
}

function EditProfilModal({ onClose, onRemoveAvatar, onPickAvatar }: { onClose: () => void; onRemoveAvatar: () => void; onPickAvatar: () => void }) {
  const user = useUser()!;
  const router = useRouter();
  const toast = useToast();
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const [errors, setErrors] = useState<Record<string, string[] | undefined>>({});
  const [pending, startTransition] = useTransition();

  function save() {
    startTransition(async () => {
      const r = await updateProfileAction({ full_name: name, phone });
      if (r.ok) {
        toast('Profil pengguna berhasil diperbarui');
        router.refresh();
        onClose();
      } else setErrors(r.fieldErrors ?? {});
    });
  }

  return (
    <Modal id="editProfilModal" onClose={onClose}>
      <div className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-extrabold text-slate-900">Ubah Profil Pengguna</h3>
          <CloseButton onClick={onClose} />
        </div>
        <div className="space-y-3.5">
          <div className="flex items-center gap-3.5 p-3 rounded-xl bg-slate-50 border border-cardBorder">
            <div className="w-14 h-14 rounded-full bg-navySidebar text-white font-extrabold text-lg flex items-center justify-center overflow-hidden shrink-0 border-2 border-cyanBrand"><UserAvatar user={user} /></div>
            <div className="flex-1 min-w-0 space-y-1.5">
              <p className="text-xs font-extrabold text-slate-800">Foto Profil</p>
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" onClick={onPickAvatar} className="px-3 py-1.5 rounded-lg bg-cyanBrand hover:bg-cyanBrand-dark text-white text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer"><Upload className="w-3 h-3" /><span>Unggah Foto</span></button>
                {user.avatarUrl && <button type="button" onClick={onRemoveAvatar} className="px-2.5 py-1.5 rounded-lg border border-slate-300 hover:bg-red-50 text-red-600 text-[11px] font-bold cursor-pointer">Hapus</button>}
              </div>
              <p className="text-[10px] text-slate-500">Format JPG, PNG, atau WebP (dikompresi otomatis)</p>
            </div>
          </div>
          <div>
            <label htmlFor="editNamaInput" className="block text-xs font-bold text-slate-700 mb-1">Nama Lengkap</label>
            <input id="editNamaInput" type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
            <FieldError errors={errors.full_name} />
          </div>
          <div>
            <label htmlFor="editPhoneInput" className="block text-xs font-bold text-slate-700 mb-1">Nomor WhatsApp</label>
            <input id="editPhoneInput" type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="08xx-xxxx-xxxx" className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
            <FieldError errors={errors.phone} />
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 cursor-pointer">Batal</button>
          <button type="button" disabled={pending} onClick={save} className="px-4 py-2 rounded-xl bg-cyanBrand disabled:opacity-60 text-white text-xs font-bold cursor-pointer">{pending ? 'Menyimpan…' : 'Simpan Perubahan'}</button>
        </div>
      </div>
    </Modal>
  );
}
