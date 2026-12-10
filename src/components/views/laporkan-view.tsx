'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ShieldPlus } from 'lucide-react';
import type { Campus, ItemType } from '@/lib/types';
import { CAMPUS_BUILDINGS, CAMPUS_LABEL, CATEGORIES } from '@/lib/constants';
import { getBadgeTierInfo } from '@/lib/badges';
import { nowForDatetimeLocal } from '@/lib/format';
import { uploadImage, validateImageFile } from '@/lib/image';
import { createItemAction } from '@/actions/items';
import { FieldError, inputClass } from '../ui';
import { ShellBadge } from '../svg/shell-badge';
import { useToast, useUser } from '../providers';

export function LaporkanView({ initialMode }: { initialMode: ItemType }) {
  const user = useUser();
  const router = useRouter();
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);

  const [mode, setMode] = useState<ItemType>(initialMode);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>('Elektronik');
  const [description, setDescription] = useState('');
  const [publicChar, setPublicChar] = useState('');
  const [campus, setCampus] = useState<'' | Campus>('');
  const [building, setBuilding] = useState('');
  const [room, setRoom] = useState('');
  const [when, setWhen] = useState('');
  const [secret, setSecret] = useState('');
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [errors, setErrors] = useState<Record<string, string[] | undefined>>({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => setWhen(nowForDatetimeLocal()), []);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const info = getBadgeTierInfo(user?.points ?? 0);
  const buildings = campus ? CAMPUS_BUILDINGS[campus] : [];
  const isLost = mode === 'kehilangan';

  function onCampus(v: string) {
    setCampus(v as '' | Campus);
    setBuilding(''); // Tingkat 2 mengikuti Tingkat 1
  }

  function onPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    const err = validateImageFile(f, false);
    if (err) {
      toast(err);
      e.target.value = '';
      return;
    }
    setPhoto(f);
    setPreview(URL.createObjectURL(f));
  }
  function clearPhoto() {
    setPhoto(null);
    setPreview('');
    if (fileRef.current) fileRef.current.value = '';
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return router.push('/login?redirect=/laporkan');
    setErrors({});
    setFormError('');
    setSubmitting(true);
    try {
      let photoUrl = '';
      if (photo) photoUrl = await uploadImage('barang-photos', photo, user.id);

      const r = await createItemAction({
        type: mode,
        title,
        category,
        public_description: description,
        public_characteristic: publicChar,
        campus,
        building_zone: building,
        room_detail: room,
        incident_time: new Date(when).toISOString(),
        secret_hint: secret,
        photo_url: photoUrl,
      });

      if (r.ok) {
        toast(`Laporan "${title}" berhasil diterbitkan!`);
        router.push('/aktivitas');
        router.refresh();
      } else {
        setErrors(r.fieldErrors ?? {});
        setFormError(r.error);
      }
    } catch (err) {
      setFormError(err instanceof Error ? `Gagal mengunggah foto: ${err.message}` : 'Terjadi kendala. Coba lagi.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="app-view flex-1 w-full max-w-[1220px] mx-auto px-5 sm:px-8 py-6 pb-32 lg:pb-10 space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-[26px] font-extrabold text-slate-900 tracking-tight">Buat Laporan</h1>
        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-extrabold ${info.tier.pillClass}`}>
          <ShellBadge tier={info.tier} locked={info.isStarter} className="w-4 h-4 shrink-0" />
          <span>{info.activeTitle}</span>
        </span>
      </div>

      <form onSubmit={submit} noValidate className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Kolom kiri */}
        <div className="lg:col-span-6 space-y-4">
          <div className="grid grid-cols-2 rounded-full border border-slate-300 bg-white p-0.5 overflow-hidden" role="group" aria-label="Jenis laporan">
            <button type="button" onClick={() => setMode('kehilangan')} aria-pressed={isLost} className={isLost ? 'py-2 rounded-full bg-navySidebar text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer' : 'py-2 rounded-full bg-transparent text-slate-800 text-xs sm:text-sm font-semibold transition-colors cursor-pointer'}>Saya Kehilangan</button>
            <button type="button" onClick={() => setMode('temuan')} aria-pressed={!isLost} className={!isLost ? 'py-2 rounded-full bg-navySidebar text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer' : 'py-2 rounded-full bg-transparent text-slate-800 text-xs sm:text-sm font-semibold transition-colors cursor-pointer'}>Saya Menemukan</button>
          </div>

          <div>
            <label htmlFor="lapNamaBarang" className="block text-xs font-bold text-slate-900 mb-1.5">Nama barang</label>
            <input id="lapNamaBarang" type="text" required maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Contoh: Dompet cokelat, Kunci motor Honda" className={inputClass} />
            <FieldError errors={errors.title} />
          </div>

          <div>
            <span className="block text-xs font-bold text-slate-900 mb-2">Kategori barang</span>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <button key={c.name} type="button" onClick={() => setCategory(c.name)} aria-pressed={category === c.name} className={`px-3.5 py-1.5 rounded-full text-xs ${category === c.name ? 'font-bold bg-navySidebar text-white border border-navySidebar' : 'font-semibold bg-white border border-slate-300 text-slate-800 hover:border-slate-500'} cursor-pointer`}>{c.name}</button>
              ))}
            </div>
            <FieldError errors={errors.category} />
          </div>

          <div>
            <label htmlFor="lapDeskripsi" className="block text-xs font-bold text-slate-900 mb-1.5">Deskripsi barang</label>
            <textarea id="lapDeskripsi" rows={3} required maxLength={1000} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Menjelaskan ciri umum barang (minimal 10 karakter)" className={inputClass} />
            <FieldError errors={errors.public_description} />
          </div>

          <div>
            <label htmlFor="lapCiriPublik" className="block text-xs font-bold text-slate-900 mb-1.5">Ciri khusus yang aman dipublikasikan</label>
            <input id="lapCiriPublik" type="text" maxLength={200} value={publicChar} onChange={(e) => setPublicChar(e.target.value)} placeholder="Contoh: ada stiker bunga di sisi kiri" className={inputClass} />
          </div>
        </div>

        {/* Kolom kanan */}
        <div className="lg:col-span-6 space-y-4">
          <h2 className="text-[18px] font-extrabold text-slate-900">{isLost ? 'Lokasi kehilangan' : 'Lokasi penemuan'}</h2>

          {/* Tingkat 1 */}
          <div>
            <label htmlFor="lapKawasanKampus" className="block text-xs font-bold text-slate-900 mb-1.5">Kawasan kampus</label>
            <select id="lapKawasanKampus" required value={campus} onChange={(e) => onCampus(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-cyanBrand">
              <option value="">Pilih kawasan kampus terlebih dahulu</option>
              <option value="Kampus 1">{CAMPUS_LABEL['Kampus 1']}</option>
              <option value="Kampus 2">{CAMPUS_LABEL['Kampus 2']}</option>
            </select>
            <FieldError errors={errors.campus} />
          </div>

          {/* Tingkat 2 */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="lapGedungZona" className="block text-xs font-bold text-slate-900">Gedung / zona</label>
              <span className={campus ? 'text-[11px] font-bold text-cyanBrand-dark' : 'text-[11px] font-semibold text-slate-500'}>
                {campus ? `${buildings.length} gedung tersedia di ${campus}` : 'Pilih kawasan kampus dulu'}
              </span>
            </div>
            <select id="lapGedungZona" required disabled={!campus} value={building} onChange={(e) => setBuilding(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-cyanBrand disabled:opacity-60 disabled:cursor-not-allowed">
              <option value="">{campus ? `Pilih gedung / zona di ${campus}` : 'Pilih kawasan kampus terlebih dahulu'}</option>
              {buildings.map((b) => <option key={b.name} value={b.name}>{b.name}</option>)}
            </select>
            <FieldError errors={errors.building_zone} />
          </div>

          {/* Tingkat 3 */}
          <div>
            <label htmlFor="lapDetailRuangan" className="block text-xs font-bold text-slate-900 mb-1.5">
              Detail titik / ruangan <span className="font-medium text-slate-500">(opsional)</span>
            </label>
            <input id="lapDetailRuangan" type="text" maxLength={160} value={room} onChange={(e) => setRoom(e.target.value)} placeholder="Contoh: Lantai 2 Ruang 204, meja baca timur, atau dekat tangga" className={inputClass} />
          </div>

          <div>
            <label htmlFor="lapWaktuInput" className="block text-xs font-bold text-slate-900 mb-1.5">{isLost ? 'Tanggal dan perkiraan waktu kehilangan' : 'Tanggal dan perkiraan waktu penemuan'}</label>
            <input id="lapWaktuInput" type="datetime-local" required value={when} max={nowForDatetimeLocal()} onChange={(e) => setWhen(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-cyanBrand" />
            <FieldError errors={errors.incident_time} />
          </div>

          <div>
            <label htmlFor="lapInfoTambahan" className="block text-xs font-bold text-slate-900 mb-1.5">Informasi tambahan</label>
            <textarea id="lapInfoTambahan" rows={2} maxLength={300} value={secret} onChange={(e) => setSecret(e.target.value)} placeholder="Informasi tambahan (ciri rahasia untuk verifikasi)" className={inputClass} />
            <p className="text-[10.5px] text-slate-500 mt-1">Ciri rahasia tidak ditampilkan ke publik — hanya Anda yang bisa melihatnya untuk mencocokkan klaim.{!isLost && ' Wajib diisi untuk laporan penemuan.'}</p>
            <FieldError errors={errors.secret_hint} />
          </div>

          <div>
            <span className="block text-xs font-bold text-slate-900 mb-1.5">Foto barang</span>
            <div className="rounded-2xl border border-dashed border-slate-400 bg-white p-3.5">
              <input ref={fileRef} type="file" accept="image/jpeg,image/png" onChange={onPhoto} className="hidden" aria-label="Pilih foto barang" />
              {photo && (
                <div className="mb-2.5 flex items-center justify-between bg-slate-50 p-2 rounded-xl border border-cardBorder">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={preview} alt="Pratinjau foto" className="w-11 h-11 rounded-lg object-cover" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-800 truncate max-w-[180px]">{photo.name}</p>
                      <p className="text-[11px] text-emerald-700 font-semibold">Siap dilampirkan</p>
                    </div>
                  </div>
                  <button type="button" onClick={clearPhoto} className="text-xs font-bold text-red-600 px-2 py-1 cursor-pointer">Hapus</button>
                </div>
              )}
              <button type="button" onClick={() => fileRef.current?.click()} className="w-full py-2.5 rounded-xl border border-slate-400 hover:bg-slate-50 text-xs sm:text-sm font-bold text-slate-900 cursor-pointer">Pilih Foto dari Galeri</button>
            </div>
            <p className="text-[10.5px] text-slate-500 mt-1.5 leading-relaxed">
              Disarankan untuk melampirkan foto agar dikenali, JPG atau PNG, dikompresi otomatis di perangkat Anda sebelum diunggah. Jangan unggah KTP, kartu pelajar, kartu bank, atau dokumen sensitif.
            </p>
          </div>

          {formError && <p className="text-xs font-semibold text-red-600" role="alert">{formError}</p>}

          <button type="submit" disabled={submitting} className="w-full py-3 rounded-xl bg-coralBrand-orange hover:bg-[#BE4322] disabled:opacity-60 text-white font-bold text-sm transition-colors cursor-pointer">
            {submitting ? 'Menerbitkan laporan…' : 'Tinjau Laporan'}
          </button>
        </div>
      </form>
    </main>
  );
}
