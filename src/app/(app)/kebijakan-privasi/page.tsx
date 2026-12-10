import { ShieldCheck } from 'lucide-react';
import { SITE, hasPlaceholder } from '@/lib/site-config';
import { InfoMain, InfoPageHeader } from '@/components/info-page';

export const metadata = { title: 'Kebijakan Privasi' };

const NUM = {
  cyan: 'bg-cyanBrand',
  coral: 'bg-coralBrand-orange',
  amber: 'bg-amber-600',
  green: 'bg-emerald-600',
  navy: 'bg-navySidebar',
};

function Clause({ n, color, title, children }: { n: number; color: keyof typeof NUM; title: string; children: React.ReactNode }) {
  return (
    <section className="bg-white rounded-2xl border border-cardBorder p-5 space-y-2.5">
      <div className="flex items-center gap-2.5">
        <span className={`w-7 h-7 rounded-lg ${NUM[color]} text-white font-extrabold text-xs flex items-center justify-center shrink-0`}>{n}</span>
        <h3 className="text-sm font-extrabold text-slate-900">{title}</h3>
      </div>
      {children}
    </section>
  );
}
const P = ({ children }: { children: React.ReactNode }) => <p className="text-xs text-slate-700 leading-relaxed">{children}</p>;
const UL = ({ children }: { children: React.ReactNode }) => <ul className="space-y-1.5 text-xs text-slate-600 pl-4 list-disc">{children}</ul>;

export default function KebijakanPrivasiPage() {
  return (
    <InfoMain>
      <InfoPageHeader crumb="Kebijakan Privasi" title="Kebijakan Privasi & Keamanan Data" />

      <div className="bg-white rounded-2xl border border-cardBorder p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-cyanBrand-soft text-cyanBrand-dark flex items-center justify-center shrink-0 mt-0.5"><ShieldCheck className="w-6 h-6" /></div>
          <div className="space-y-1">
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900">Komitmen Perlindungan Privasi Civitas UIN Gus Dur</h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-3xl">
              SIKERANG berkomitmen melindungi data pribadi seluruh pengguna serta menjaga kerahasiaan detail barang agar proses pengembalian berlangsung aman, jujur, dan bebas dari penyalahgunaan informasi.
            </p>
          </div>
        </div>
        <span className="px-3 py-1 rounded-full bg-slate-100 border border-cardBorder text-[11px] font-bold text-slate-700 shrink-0">Pembaruan: {SITE.privacyLastUpdated}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Clause n={1} color="cyan" title="Data Pribadi yang Dikumpulkan">
          <P>Saat mendaftar dan menggunakan SIKERANG, kami hanya mengumpulkan informasi yang diperlukan untuk identifikasi civitas akademika dan koordinasi pengembalian barang, meliputi:</P>
          <UL>
            <li>Nama lengkap, NIM/NIP, dan alamat email kampus (<code>@mhs.uingusdur.ac.id</code> / <code>@uingusdur.ac.id</code>) atau email aktif.</li>
            <li>Nomor WhatsApp aktif untuk mempermudah komunikasi titik serah terima barang.</li>
            <li>Foto profil (opsional) serta data laporan kehilangan/penemuan yang Anda unggah.</li>
          </UL>
        </Clause>

        <Clause n={2} color="coral" title="Kerahasiaan Ciri Barang (Zero-Leak)">
          <P>Setiap laporan memiliki kolom <strong>Informasi Tambahan / Ciri Rahasia</strong> (contoh: isi spesifik dompet, kode kunci, nomor seri, atau tanda khusus tersembunyi).</P>
          <UL>
            <li>Ciri rahasia <strong>tidak pernah ditampilkan di katalog publik</strong> maupun denah kampus.</li>
            <li>Informasi tersebut hanya dapat dilihat oleh pemilik laporan untuk memverifikasi jawaban pengklaim yang sah.</li>
          </UL>
        </Clause>

        <Clause n={3} color="amber" title="Larangan Unggah Dokumen Sensitif">
          <P>Demi mencegah pencurian identitas dan penyalahgunaan data pribadi, pengguna dilarang mengunggah foto yang menampilkan informasi sensitif secara terbuka:</P>
          <UL>
            <li>Dilarang mengunggah foto KTP, SIM, Paspor, kartu ATM/kredit, maupun barcode/NIK pada KTM.</li>
            <li>Jika menemukan kartu identitas atau dompet, cukup foto bagian luar dompet atau sampul luar tanpa memperlihatkan nomor identitas.</li>
          </UL>
        </Clause>

        <Clause n={4} color="cyan" title="Penggunaan Ruang Chat & Kontak">
          <P>
            Nomor kontak dan fitur <strong>Chat Real-Time SIKERANG</strong> disediakan semata-mata untuk memastikan kecocokan barang dan menyepakati lokasi temu di area publik kampus (seperti lobi gedung, perpustakaan,
            atau pos satpam kampus). SIKERANG tidak pernah memperjualbelikan data pengguna kepada pihak ketiga mana pun.
          </P>
        </Clause>

        <Clause n={5} color="green" title="Transparansi Poin & Validasi Voucher">
          <P>
            Perolehan <strong>Poin Amanah (+{SITE.pointsPerReturn} poin)</strong> dan penukaran <strong>Voucher Makan Rp {SITE.voucherValueRupiah.toLocaleString('id-ID')}</strong> tercatat secara otomatis pada akun Anda.
            Setiap kode QR voucher bersifat unik dan hanya berlaku untuk <strong>1 kali pemakaian</strong> setelah divalidasi oleh petugas kasir kantin kampus.
          </P>
        </Clause>

        <Clause n={6} color="navy" title="Hak Kontrol & Pembaruan Data Pengguna">
          <P>
            Anda memiliki kendali penuh atas data profil Anda. Melalui halaman <strong>Profil Pengguna</strong>, Anda dapat memperbarui nama tampilan, mengganti atau menghapus foto profil, mengubah nomor WhatsApp,
            serta keluar dari sesi akun kapan saja.
          </P>
        </Clause>
      </div>

      {/* Kontak pengelola (diatur di src/lib/site-config.ts) */}
      <section className="bg-white rounded-2xl border border-cardBorder p-5 space-y-1.5 text-xs text-slate-700">
        <h3 className="text-sm font-extrabold text-slate-900 mb-1">Pertanyaan atau Permintaan Data Pribadi?</h3>
        <p>Hubungi <b>{SITE.managerName}</b> — Email: <b>{SITE.contactEmail}</b>{SITE.contactWhatsApp ? <> • WhatsApp: <b>{SITE.contactWhatsApp}</b></> : null}</p>
        <p>Layanan tatap muka: {SITE.contactPlace}</p>
        {(hasPlaceholder(SITE.managerName) || hasPlaceholder(SITE.contactEmail)) && (
          <p className="text-[11px] font-bold text-coralBrand-text">Catatan pengembang: data kontak belum diisi — ubah di src/lib/site-config.ts.</p>
        )}
      </section>
    </InfoMain>
  );
}
