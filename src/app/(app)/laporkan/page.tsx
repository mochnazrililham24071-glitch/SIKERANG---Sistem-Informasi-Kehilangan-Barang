import { LaporkanView } from '@/components/views/laporkan-view';

export const metadata = { title: 'Buat Laporan' };

export default async function LaporkanPage({ searchParams }: { searchParams: Promise<{ mode?: string }> }) {
  const { mode } = await searchParams;
  return <LaporkanView initialMode={mode === 'temuan' ? 'temuan' : 'kehilangan'} />;
}
