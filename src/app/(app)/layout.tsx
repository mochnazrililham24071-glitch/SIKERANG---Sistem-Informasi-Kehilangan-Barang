import { AppShell } from '@/components/app-shell';
import { UserProvider } from '@/components/providers';
import { getCurrentUser } from '@/lib/data';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  return (
    <UserProvider user={user}>
      <AppShell>{children}</AppShell>
    </UserProvider>
  );
}
