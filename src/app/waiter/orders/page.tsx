'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Search, RefreshCw, ScrollText, ChevronRight, Clock, Utensils } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { OrderBadge } from '@/components/ui/Badge';
import { Reveal } from '@/components/ui/Reveal';
import { cn, formatPrice, timeAgo, ORDER_STATUS_LABELS } from '@/lib/utils';

interface Order {
  id: number;
  orderNo: string;
  status: string;
  total: number;
  createdAt: string;
  table: { id: number; number: number; label: string | null } | null;
  waiter: { id: number; name: string } | null;
  items: { id: number; quantity: number }[];
}

const ACTIVE_STATUSES = ['pending', 'confirmed', 'preparing', 'ready', 'served'];

// Onglets de filtrage
const TABS: { key: string; label: string }[] = [
  { key: 'all', label: 'Toutes' },
  { key: 'active', label: 'En cours' },
  { key: 'pending', label: ORDER_STATUS_LABELS.pending },
  { key: 'preparing', label: ORDER_STATUS_LABELS.preparing },
  { key: 'ready', label: ORDER_STATUS_LABELS.ready },
  { key: 'served', label: ORDER_STATUS_LABELS.served },
  { key: 'paid', label: ORDER_STATUS_LABELS.paid },
  { key: 'cancelled', label: ORDER_STATUS_LABELS.cancelled },
];

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [tab, setTab] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    load();
    const interval = setInterval(() => load(true), 20000);
    return () => clearInterval(interval);
  }, []);

  async function load(silent = false) {
    if (silent) setRefreshing(true);
    else setLoading(true);
    try {
      const res = await fetch('/api/orders');
      const data = await res.json();
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: orders.length, active: 0 };
    for (const o of orders) {
      c[o.status] = (c[o.status] || 0) + 1;
      if (ACTIVE_STATUSES.includes(o.status)) c.active++;
    }
    return c;
  }, [orders]);

  const stats = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todays = orders.filter((o) => new Date(o.createdAt) >= today);
    const revenue = todays
      .filter((o) => ['paid', 'completed'].includes(o.status))
      .reduce((s, o) => s + o.total, 0);
    return { active: counts.active || 0, today: todays.length, revenue };
  }, [orders, counts]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (tab === 'active' && !ACTIVE_STATUSES.includes(o.status)) return false;
      if (tab !== 'all' && tab !== 'active' && o.status !== tab) return false;
      if (q) {
        const hay = `${o.orderNo} ${o.table?.number ?? ''} ${o.table?.label ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orders, tab, search]);

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-2xl text-sand-900">Commandes</h1>
          <p className="text-sm text-sand-500 mt-0.5">Suivez toutes les commandes de la salle.</p>
        </div>
        <button
          onClick={() => load(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-sand-200 text-sand-700 text-sm font-medium hover:bg-sand-50 transition-colors self-start"
        >
          <RefreshCw className={cn('w-4 h-4', refreshing && 'animate-spin')} />
          Actualiser
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {[
          { label: 'En cours', value: String(stats.active), icon: Utensils },
          { label: 'Du jour', value: String(stats.today), icon: ScrollText },
          { label: 'Encaissé', value: formatPrice(stats.revenue), icon: Clock },
        ].map((s, i) => (
          <Reveal key={s.label} from="up" delay={i * 80}>
            <Card className="flex items-center gap-3" padding="sm">
              <div className="p-2.5 rounded-xl bg-sand-100 text-sand-600">
                <s.icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-lg font-display font-bold text-sand-900 leading-none truncate">{s.value}</p>
                <p className="text-xs text-sand-500 mt-1">{s.label}</p>
              </div>
            </Card>
          </Reveal>
        ))}
      </div>

      {/* Filtres */}
      <div className="flex flex-col gap-3">
        <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={cn(
                'shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors',
                tab === t.key ? 'bg-tchop-600 text-white' : 'bg-white border border-sand-200 text-sand-600 hover:bg-sand-100'
              )}
            >
              {t.label}
              {counts[t.key] > 0 && (
                <span className={cn('text-xs px-1.5 rounded-full', tab === t.key ? 'bg-white/20' : 'bg-sand-100')}>
                  {counts[t.key]}
                </span>
              )}
            </button>
          ))}
        </div>
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-sand-400" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="N° commande ou table..." className="pl-9" />
        </div>
      </div>

      {/* Liste */}
      {loading ? (
        <div className="space-y-2.5">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-[70px] rounded-2xl bg-sand-100 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Card className="text-center py-16">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-sand-100 text-sand-400 mb-4">
            <ScrollText className="w-7 h-7" />
          </div>
          <p className="font-display font-semibold text-sand-900">
            {search || tab !== 'all' ? 'Aucune commande' : 'Aucune commande pour le moment'}
          </p>
          <p className="text-sm text-sand-500 mt-1">
            {search || tab !== 'all' ? 'Aucune commande ne correspond à ce filtre.' : 'Les nouvelles commandes apparaîtront ici.'}
          </p>
        </Card>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((o, i) => (
            <Reveal key={o.id} from="up" delay={Math.min(i, 8) * 40}>
              <Link
                href={`/waiter/orders/${o.id}`}
                className="group flex items-center gap-4 bg-white rounded-2xl border border-sand-200 hover:border-tchop-200 hover:shadow-card-lg transition-all p-3.5 sm:p-4"
              >
                <div className="w-12 h-12 shrink-0 rounded-xl bg-sand-900 text-white flex flex-col items-center justify-center leading-none">
                  <span className="text-[9px] text-sand-400">TABLE</span>
                  <span className="font-display font-bold text-lg">{o.table?.number ?? '—'}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-display font-semibold text-sand-900 truncate">{o.orderNo}</p>
                    <OrderBadge status={o.status} />
                  </div>
                  <p className="text-xs text-sand-500 mt-0.5">
                    {o.items.reduce((s, it) => s + it.quantity, 0)} plat(s) · {timeAgo(o.createdAt)}
                    {o.waiter && <span> · {o.waiter.name}</span>}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-display font-bold text-sand-900">{formatPrice(o.total)}</p>
                </div>
                <ChevronRight className="w-5 h-5 text-sand-300 group-hover:text-tchop-600 group-hover:translate-x-0.5 transition-all shrink-0" />
              </Link>
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}
