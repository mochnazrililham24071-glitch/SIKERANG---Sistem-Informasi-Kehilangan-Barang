'use client';

import { useMemo, useState, useTransition } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, FileWarning, Search, ShieldCheck, Trash2, Users, WalletCards } from 'lucide-react';
import { adminDeleteReportAction, adminMarkVoucherUsedAction, adminSetReportStatusAction } from '@/actions/admin';
import { useToast } from '../providers';
import type { ItemStatus } from '@/lib/types';

type Report = { id: string; title: string; type: string; status: ItemStatus; campus: string; building_zone: string; created_at: string; reporter: string };
type Voucher = { id: string; code: string; status: 'AKTIF' | 'TERPAKAI'; owner: string; created_at: string };
type AdminUser = { id: string; full_name: string; email: string; nim_nip: string | null; points: number; is_verified_campus: boolean };

export function AdminView({ reports, vouchers, users }: { reports: Report[]; vouchers: Voucher[]; users: AdminUser[] }) {
  const [reportSearch, setReportSearch] = useState('');
  const [reportStatus, setReportStatus] = useState('all');
  const [campus, setCampus] = useState('all');
  const [voucherSearch, setVoucherSearch] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [pending, startTransition] = useTransition();
  const toast = useToast();

  const filteredReports = useMemo(() => reports.filter((r) => {
    const q = reportSearch.toLowerCase();
    return (!q || `${r.title} ${r.reporter} ${r.building_zone}`.toLowerCase().includes(q)) && (reportStatus === 'all' || r.status === reportStatus) && (campus === 'all' || r.campus === campus);
  }), [reports, reportSearch, reportStatus, campus]);
  const filteredVouchers = vouchers.filter((v) => !voucherSearch || `${v.code} ${v.owner}`.toLowerCase().includes(voucherSearch.toLowerCase()));
  const filteredUsers = users.filter((u) => !userSearch || `${u.full_name} ${u.email} ${u.nim_nip ?? ''}`.toLowerCase().includes(userSearch.toLowerCase()));
  const active = reports.filter((r) => r.status !== 'SELESAI').length;
  const returned = reports.filter((r) => r.status === 'SELESAI').length;
  const usedVouchers = vouchers.filter((v) => v.status === 'TERPAKAI').length;

  function run(task: () => Promise<{ ok: boolean; error?: string }>, success: string) {
    startTransition(async () => { const result = await task(); toast(result.ok ? success : result.error || 'Operasi gagal.'); });
  }

  return <main id="view-admin" className="app-view flex-1 w-full max-w-[1220px] mx-auto px-5 sm:px-8 py-6 pb-32 lg:pb-10 space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
      <div><div className="flex items-center gap-2"><span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-navySidebar text-white text-[10px] font-extrabold uppercase"><ShieldCheck className="w-3 h-3" /> Admin Utama</span><span className="text-[11px] font-semibold text-slate-500">Akses eksklusif akun utama SIKERANG</span></div><h1 className="text-[26px] font-extrabold text-slate-900 tracking-tight mt-2">Panel Admin</h1><p className="text-xs sm:text-sm text-slate-500 mt-0.5">Kelola laporan, voucher kantin, dan daftar civitas pengguna UIN Gus Dur.</p></div>
      <Link href="/" className="px-3.5 py-2 rounded-xl bg-white border border-cardBorder hover:bg-slate-50 text-xs font-bold text-slate-800 inline-flex items-center gap-1.5"><ArrowLeft className="w-3.5 h-3.5" /> Kembali</Link>
    </div>

    <section id="adminStatsGrid" className="grid grid-cols-2 lg:grid-cols-5 gap-3">
      <Stat icon={<FileWarning />} label="Laporan Aktif" value={active} hint="belum selesai" color="text-cyanBrand-dark" />
      <Stat icon={<CheckCircle2 />} label="Berhasil Dikembalikan" value={returned} hint="status selesai" color="text-emerald-700" />
      <Stat icon={<Users />} label="Pengguna Terdaftar" value={users.length} hint="civitas UIN Gus Dur" color="text-slate-900" />
      <Stat icon={<WalletCards />} label="Voucher Kantin" value={vouchers.length} hint={`${usedVouchers} terpakai`} color="text-amber-700" />
      <div className="bg-white rounded-2xl border border-cardBorder p-4"><p className="text-[10px] font-extrabold uppercase text-slate-500">Akun Admin</p><p className="text-sm font-extrabold text-coralBrand-text mt-2 truncate">Admin Utama</p><p className="text-[10px] text-slate-500 truncate">akses eksklusif</p></div>
    </section>

    <section className="bg-white rounded-2xl border border-cardBorder p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-base font-extrabold text-slate-900">Moderasi Laporan</h2><p className="text-xs text-slate-500">Hapus spam atau ubah status laporan.</p></div><span className="px-2.5 py-1 rounded-full bg-cyanBrand-soft text-cyanBrand-dark text-[10px] font-extrabold">{filteredReports.length} laporan</span></div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5"><div className="relative"><Search className="absolute left-3 top-3 w-3.5 h-3.5 text-slate-400" /><input value={reportSearch} onChange={(e) => setReportSearch(e.target.value)} placeholder="Cari judul, pelapor, lokasi..." className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-white border border-cardBorder text-xs" /></div><select value={reportStatus} onChange={(e) => setReportStatus(e.target.value)} className="px-3.5 py-2.5 rounded-xl bg-white border border-cardBorder text-xs"><option value="all">Semua Status</option><option>AKTIF</option><option>SEDANG DICARI</option><option>DALAM VERIFIKASI</option><option>SELESAI</option></select><select value={campus} onChange={(e) => setCampus(e.target.value)} className="px-3.5 py-2.5 rounded-xl bg-white border border-cardBorder text-xs"><option value="all">Semua Kampus</option><option>Kampus 1</option><option>Kampus 2</option></select></div>
      <div id="adminReportsList" className="space-y-2.5">{filteredReports.length ? filteredReports.map((r) => <div key={r.id} className="rounded-xl border border-cardBorder p-3 flex flex-col xl:flex-row xl:items-center gap-3"><div className="min-w-0 flex-1"><p className="text-xs font-extrabold text-slate-900 truncate">{r.title}</p><p className="text-[10.5px] text-slate-500 truncate">{r.reporter} • {r.campus} • {r.building_zone}</p><span className="inline-flex mt-1 px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[9px] font-extrabold">{r.status}</span></div><div className="flex flex-wrap gap-1.5"><select disabled={pending} value={r.status} onChange={(e) => run(() => adminSetReportStatusAction(r.id, e.target.value as ItemStatus), 'Status laporan diperbarui')} className="px-2 py-1.5 rounded-lg border border-cardBorder text-[10px] font-bold"><option>AKTIF</option><option>SEDANG DICARI</option><option>DALAM VERIFIKASI</option><option>SELESAI</option></select><button disabled={pending} onClick={() => run(() => adminDeleteReportAction(r.id), 'Laporan dihapus')} className="px-2.5 py-1.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-[10px] font-extrabold inline-flex items-center gap-1"><Trash2 className="w-3 h-3" /> Hapus</button></div></div>) : <Empty text="Tidak ada laporan yang sesuai filter." />}</div>
    </section>

    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5"><section className="bg-white rounded-2xl border border-cardBorder p-4 sm:p-5 space-y-4"><div><h2 className="text-base font-extrabold text-slate-900">Manajemen Voucher Kantin</h2><p className="text-xs text-slate-500">Cari kode dan tandai terpakai secara manual.</p></div><input value={voucherSearch} onChange={(e) => setVoucherSearch(e.target.value)} placeholder="Cari kode voucher..." className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-cardBorder text-xs" /><div id="adminVouchersList" className="space-y-2.5">{filteredVouchers.length ? filteredVouchers.map((v) => <div key={v.id} className="rounded-xl border border-cardBorder p-3 flex items-center justify-between gap-2"><div className="min-w-0"><p className="font-mono text-[11px] font-extrabold text-slate-900 truncate">{v.code}</p><p className="text-[10px] text-slate-500 truncate">{v.owner}</p></div><button disabled={pending || v.status === 'TERPAKAI'} onClick={() => run(() => adminMarkVoucherUsedAction(v.id), 'Voucher ditandai terpakai')} className="shrink-0 px-2.5 py-1.5 rounded-lg text-[10px] font-extrabold bg-amber-500 text-white disabled:bg-slate-100 disabled:text-slate-500">{v.status === 'TERPAKAI' ? 'Terpakai' : 'Tandai Terpakai'}</button></div>) : <Empty text="Kode voucher tidak ditemukan." />}</div></section>
      <section className="bg-white rounded-2xl border border-cardBorder p-4 sm:p-5 space-y-4"><div><h2 className="text-base font-extrabold text-slate-900">Daftar Mahasiswa / Pengguna</h2><p className="text-xs text-slate-500">Daftar ini hanya dapat dilihat admin utama. Hak admin tidak dapat diberikan ke pengguna lain.</p></div><input value={userSearch} onChange={(e) => setUserSearch(e.target.value)} placeholder="Cari nama, NIM, atau email..." className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-cardBorder text-xs" /><div id="adminUsersList" className="space-y-2.5">{filteredUsers.map((u) => <div key={u.id} className="rounded-xl border border-cardBorder p-3 flex items-center gap-3"><div className="w-9 h-9 rounded-full bg-cyanBrand text-white font-extrabold text-xs flex items-center justify-center shrink-0">{u.full_name?.charAt(0) || '?'}</div><div className="min-w-0 flex-1"><p className="text-xs font-extrabold text-slate-900 truncate">{u.full_name || 'Pengguna'}</p><p className="text-[10px] text-slate-500 truncate">{u.nim_nip || 'NIM/NIP belum diisi'} • {u.email}</p><p className="text-[10px] font-bold text-cyanBrand-dark">{u.points} poin</p></div><span className="px-2 py-1 rounded-full text-[9px] font-extrabold bg-slate-100 text-slate-700">{u.is_verified_campus ? 'Civitas Terverifikasi' : 'Akun'}</span></div>)}</div></section></div>
  </main>;
}

function Stat({ icon, label, value, hint, color }: { icon: React.ReactNode; label: string; value: number; hint: string; color: string }) { return <div className="bg-white rounded-2xl border border-cardBorder p-4"><div className="flex items-center justify-between"><p className="text-[10px] font-extrabold uppercase text-slate-500">{label}</p><span className="text-cyanBrand-dark">{icon}</span></div><p className={`text-2xl font-extrabold mt-1 tabular-nums ${color}`}>{value}</p><p className="text-[10px] text-slate-500">{hint}</p></div>; }
function Empty({ text }: { text: string }) { return <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-xs text-slate-500">{text}</div>; }
