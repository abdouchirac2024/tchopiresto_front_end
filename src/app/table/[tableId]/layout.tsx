import { UtensilsCrossed } from 'lucide-react';

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-sand-50">
      {/* Header mobile */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-sand-100">
        <div className="flex items-center justify-between px-4 py-3 max-w-lg mx-auto">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-tchop-600 text-white flex items-center justify-center">
              <UtensilsCrossed className="w-4 h-4" />
            </div>
            <span className="font-display font-bold text-sand-900">
              Tchopi<span className="text-tchop-600">Resto</span>
            </span>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-lg mx-auto pb-24">
        {children}
      </main>
    </div>
  );
}
