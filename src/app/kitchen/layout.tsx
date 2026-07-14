import { AppShell } from '@/components/layout/AppShell';
import { KITCHEN_NAV } from '@/config/navigation';

export default function KitchenLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell nav={KITCHEN_NAV} title="Cuisine" roleLabel="Cuisinier" userName="Marie">
      {children}
    </AppShell>
  );
}
