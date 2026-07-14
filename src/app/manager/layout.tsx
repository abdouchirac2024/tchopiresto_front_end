import { AppShell } from '@/components/layout/AppShell';
import { MANAGER_NAV } from '@/config/navigation';

export default function ManagerLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell nav={MANAGER_NAV} title="Espace Gérant" roleLabel="Manager" userName="Admin">
      {children}
    </AppShell>
  );
}
