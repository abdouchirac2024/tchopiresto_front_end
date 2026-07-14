import { AppShell } from '@/components/layout/AppShell';
import { WAITER_NAV } from '@/config/navigation';

export default function WaiterLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell nav={WAITER_NAV} title="Espace Serveur" roleLabel="Serveur" userName="Jean">
      {children}
    </AppShell>
  );
}
