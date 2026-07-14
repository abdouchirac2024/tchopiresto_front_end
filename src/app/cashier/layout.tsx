import { AppShell } from '@/components/layout/AppShell';
import { CASHIER_NAV } from '@/config/navigation';

export default function CashierLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell nav={CASHIER_NAV} title="Caisse" roleLabel="Caissier" userName="Paul">
      {children}
    </AppShell>
  );
}
