import { getItems } from '@/lib/data';
import { BerandaView } from '@/components/views/beranda-view';

export const metadata = { title: 'Beranda' };

export default async function BerandaPage() {
  const items = await getItems(40);
  return <BerandaView items={items} />;
}
