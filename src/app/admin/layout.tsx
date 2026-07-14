import { AppShell } from '@/components/layout/AppShell';
import { ADMIN_NAV } from '@/config/navigation';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell nav={ADMIN_NAV} title="Administration" roleLabel="Administrateur" userName="Admin">
      {children}
    </AppShell>
  );
}
