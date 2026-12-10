// Tampil SEKETIKA saat berpindah halaman (sambil data server di-stream) → tidak ada layar kosong / reload penuh.
// Sidebar & navbar kerang tetap terpasang karena berada di layout.
export default function Loading() {
  return (
    <main className="app-view flex-1 w-full max-w-[1220px] mx-auto px-5 sm:px-8 py-6 pb-32 lg:pb-10 space-y-5" aria-busy="true" aria-label="Memuat halaman">
      <div className="h-8 w-56 rounded-lg bg-slate-200/80 animate-pulse" />
      <div className="h-32 rounded-2xl bg-slate-200/70 animate-pulse" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-[108px] rounded-2xl bg-slate-200/60 animate-pulse" />
        ))}
      </div>
    </main>
  );
}
