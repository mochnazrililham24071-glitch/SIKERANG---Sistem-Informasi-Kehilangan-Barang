import { getItems } from '@/lib/data';
import { KatalogView } from '@/components/views/katalog-view';

export const metadata = { title: 'Katalog Barang' };

export default async function KatalogPage({ searchParams }: { searchParams: Promise<{ kategori?: string }> }) {
  const { kategori } = await searchParams;
  const items = await getItems(300);
  return <KatalogView items={items} initialCategory={kategori ?? 'Semua'} />;
}
