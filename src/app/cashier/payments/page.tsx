'use client';

import { useEffect, useMemo, useState } from 'react';
import { RefreshCw, Search, CreditCard, Wallet, Receipt, Banknote } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Reveal } from '@/components/ui/Reveal';
import { cn, formatPrice, formatDateTime } from '@/lib/utils';

interface Payment {
  id: number;
  amount: number;
  received: number | null;
  change: number | null;
  status: string;
  reference: string | null;
  createdAt: string;
  order: { id: number; orderNo: string; tableId: number; total: number } | null;
  paymentMethod: { id: number; label: string } | null;
  cashier: { id: number; name: string } | null;
}

const STATUS_VARIANT: Record<string, 'green' | 'gold' | 'red' | 'gray'> = {
  paid: 'green',
  partial: 'gold',
  refunded: 'red',
};

const STATUS_LABEL: Record<string, string> = {
  paid: 'Payé',
  partial: 'Partiel',
  refunded: 'Remboursé',
};

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [period, setPeriod] = useState<'today' | 'all'>('today');
  const [search, setSearch] = useState('');

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [period]);

  async function load(silent = false) {
    if (silent) setRefreshing(true);
    else setLoading(true);
    try {
      const url = period === 'today' ? '/api/payments?today=true' : '/api/payments';
      const res = await fetch(url);
      const data = await res.json();
      setPayments(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  const stats = useMemo(() => {
    const paid = payments.filter((p) => p.status === 'paid');
    const total = paid.reduce((s, p) => s + p.amount, 0);
    const byMethod = new Map<string, number>();
    for (const p of paid) {
      const m = p.paymentMethod?.label ?? 'Autre';
      byMethod.set(m, (byMethod.get(m) || 0) + p.amount);
    }
    return { total, count: payments.length, byMethod: [...byMethod.entries()] };
  }, [payments]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return payments;
    return payments.filter(
      (p) =>
        p.order?.orderNo.toLowerCase().includes(q) ||
        p.paymentMethod?.label.toLowerCase().includes(q) ||
        p.cashier?.name.toLowerCase().includes(q)
    );
  }, [payments, search]);

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-2xl text-sand-900">Paiements</h1>
          <p className="text-sm text-sand-500 mt-0.5">Historique des encaissements.</p>
        </div>
        <div className="flex items-center gap-2 self-start">
          <div className="inline-flex bg-white border border-sand-200 rounded-xl p-1">
            {(['today', 'all'] as const).map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
                  period === p ? 'bg-tchop-600 text-white' : 'text-sand-600 hover:bg-sand-100'
                )}
              >
                {p === 'today' ? "Aujourd'hui" : 'Tout'}
              </button>
            ))}
          </div>
          <button
            onClick={() => load(true)}
            className="p-2.5 rounded-xl bg-white border border-sand-200 text-sand-600 hover:bg-sand-50 transition-colors"
            title="Actualiser"
          >
            <RefreshCw className={cn('w-4 h-4', refreshing && 'animate-spin')} />
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <Reveal from="up">
          <Card className="bg-sand-900 text-white border-none flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-white/10">
              <Wallet className="w-5 h-5 text-tchop-400" />
            </div>
            <div>
              <p className="text-xl font-display font-bold leading-none">{formatPrice(stats.total)}</p>
              <p className="text-xs text-sand-300 mt-1">Total encaissé</p>
            </div>
          </Card>
        </Reveal>
        <Reveal from="up" delay={80}>
          <Card className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-sand-100 text-sand-600">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xl font-display font-bold text-sand-900 leading-none">{stats.count}</p>
              <p className="text-xs text-sand-500 mt-1">Transactions</p>
            </div>
          </Card>
        </Reveal>
        <Reveal from="up" delay={160}>
          <Card className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-sand-100 text-sand-600">
              <Banknote className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-sand-900 leading-tight truncate">
                {stats.byMethod.length ? stats.byMethod.map(([m]) => m).join(', ') : '—'}
              </p>
              <p className="text-xs text-sand-500 mt-1">Moyens utilisés</p>
            </div>
          </Card>
        </Reveal>
      </div>

      {/* Recherche */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-sand-400" />
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="N° commande, moyen, caissier..." className="pl-9" />
      </div>

      {/* Liste */}
      {loading ? (
        <div className="space-y-2.5">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-[68px] rounded-2xl bg-sand-100 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Card className="text-center py-16">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-sand-100 text-sand-400 mb-4">
            <CreditCard className="w-7 h-7" />
          </div>
          <p className="font-display font-semibold text-sand-900">
            {search ? 'Aucun résultat' : period === 'today' ? "Aucun paiement aujourd'hui" : 'Aucun paiement'}
          </p>
          <p className="text-sm text-sand-500 mt-1">Les encaissements apparaîtront ici.</p>
        </Card>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((p, i) => (
            <Reveal key={p.id} from="up" delay={Math.min(i, 8) * 40}>
              <Card className="flex items-center gap-3 sm:gap-4" padding="sm">
                <div className="w-11 h-11 shrink-0 rounded-xl bg-tchop-100 text-tchop-600 flex items-center justify-center">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-display font-semibold text-sand-900 truncate">
                      {p.order?.orderNo ?? 'Commande'}
                    </p>
                    <Badge variant={STATUS_VARIANT[p.status] ?? 'gray'}>
                      {STATUS_LABEL[p.status] ?? p.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-sand-500 mt-0.5 truncate">
                    {p.paymentMethod?.label ?? 'Moyen inconnu'}
                    {p.cashier && <span> · {p.cashier.name}</span>}
                    <span> · {formatDateTime(p.createdAt)}</span>
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-display font-bold text-sand-900">{formatPrice(p.amount)}</p>
                  {p.change != null && p.change > 0 && (
                    <p className="text-xs text-sand-400">rendu {formatPrice(p.change)}</p>
                  )}
                </div>
              </Card>
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}
