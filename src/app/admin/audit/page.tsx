'use client';

import { useEffect, useMemo, useState } from 'react';
import { ScrollText, RefreshCw, Search, ShieldAlert } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Reveal } from '@/components/ui/Reveal';
import { cn, formatDateTime } from '@/lib/utils';

interface AuditEntry {
  id: number;
  action: string;
  entity: string;
  entityId: number;
  details: string | null;
  createdAt: string;
  user: { id: number; name: string; username: string } | null;
}

function actionVariant(action: string): 'green' | 'gold' | 'red' | 'gray' {
  if (action.includes('cancel') || action.includes('refund') || action.includes('delete')) return 'red';
  if (action.includes('create')) return 'green';
  if (action.includes('update') || action.includes('price') || action.includes('status')) return 'gold';
  return 'gray';
}

export default function AuditPage() {
  const [logs, setLogs] = useState<AuditEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/audit');
      const data = await res.json();
      setLogs(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return logs;
    return logs.filter(
      (l) =>
        l.action.toLowerCase().includes(q) ||
        l.entity.toLowerCase().includes(q) ||
        l.user?.name.toLowerCase().includes(q)
    );
  }, [logs, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-2xl text-sand-900">Journal d&apos;audit</h1>
          <p className="text-sm text-sand-500 mt-0.5">Historique des actions sensibles du système.</p>
        </div>
        <button
          onClick={load}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-sand-200 text-sand-700 text-sm font-medium hover:bg-sand-50 transition-colors self-start"
        >
          <RefreshCw className={cn('w-4 h-4', loading && 'animate-spin')} />
          Actualiser
        </button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-sand-400" />
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher une action, entité, utilisateur..." className="pl-9" />
      </div>

      {loading ? (
        <div className="space-y-2.5">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-16 rounded-2xl bg-sand-100 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Card className="text-center py-16">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-sand-100 text-sand-400 mb-4">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <p className="font-display font-semibold text-sand-900">
            {search ? 'Aucun résultat' : 'Aucune action enregistrée'}
          </p>
          <p className="text-sm text-sand-500 mt-1 max-w-sm mx-auto">
            {search
              ? 'Essayez un autre terme de recherche.'
              : "Les annulations, remboursements et modifications sensibles apparaîtront ici."}
          </p>
        </Card>
      ) : (
        <Card padding="none" className="overflow-hidden">
          {/* En-tête desktop */}
          <div className="hidden md:grid grid-cols-12 gap-4 px-5 py-3 border-b border-sand-100 text-xs font-semibold text-sand-400 uppercase tracking-wider">
            <span className="col-span-3">Action</span>
            <span className="col-span-3">Entité</span>
            <span className="col-span-3">Utilisateur</span>
            <span className="col-span-3">Date</span>
          </div>
          <div className="divide-y divide-sand-100">
            {filtered.map((l) => (
              <div key={l.id} className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 px-5 py-3.5 md:items-center hover:bg-sand-50 transition-colors">
                <div className="md:col-span-3">
                  <Badge variant={actionVariant(l.action)} className="font-mono">{l.action}</Badge>
                </div>
                <div className="md:col-span-3 text-sm text-sand-700">
                  {l.entity} <span className="text-sand-400">#{l.entityId}</span>
                </div>
                <div className="md:col-span-3 text-sm text-sand-700">
                  {l.user ? (
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-6 h-6 rounded-full bg-tchop-600 text-white text-[10px] font-bold flex items-center justify-center">
                        {l.user.name.charAt(0).toUpperCase()}
                      </span>
                      {l.user.name}
                    </span>
                  ) : (
                    <span className="text-sand-400">Système</span>
                  )}
                </div>
                <div className="md:col-span-3 text-sm text-sand-500">{formatDateTime(l.createdAt)}</div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
