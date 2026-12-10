import { getItems } from '@/lib/data';
import { PetaView } from '@/components/views/peta-view';

export const metadata = { title: 'Peta & Denah Kampus' };

export default async function PetaPage() {
  const items = await getItems(300);
  return <PetaView items={items} />;
}
