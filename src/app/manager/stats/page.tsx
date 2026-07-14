'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  DollarSign,
  ShoppingCart,
  Receipt,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { cn, formatPrice } from '@/lib/utils';
import { ORDER_STATUS_LABELS } from '@/lib/utils';

interface Analytics {
  days: number;
  series: { date: string; revenue: number; orders: number }[];
  totals: { revenue: number; orders: number; paidOrders: number; avgOrderValue: number };
  bestDay: { date: string; revenue: number; orders: number } | null;
  statusCounts: Record<string, number>;
  topProducts: { name: string; totalSold: number }[];
  revenueBreakdown: { method: string; amount: number }[];
}

const RANGES = [
  { days: 7, label: '7 jours' },
  { days: 30, label: '30 jours' },
  { days: 90, label: '90 jours' },
];

export default function StatsPage() {
  const [range, setRange] = useState(7);
  const [data, setData] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/manager/analytics?days=${range}`)
      .then((r) => r.json())
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [range]);

  const maxRevenue = useMemo(
    () => (data ? Math.max(1, ...data.series.map((s) => s.revenue)) : 1),
    [data]
  );

  const dayLabel = (iso: string) =>
    new Date(iso).toLocaleDateString('fr-CM', { weekday: 'short', day: 'numeric' });

  if (loading || !data) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-sand-100 rounded animate-pulse" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-24 rounded-2xl bg-sand-100 animate-pulse" />
          ))}
        </div>
        <div className="h-64 rounded-2xl bg-sand-100 animate-pulse" />
      </div>
    );
  }

  const kpis = [
    {
      label: 'Chiffre d\'affaires',
      value: formatPrice(data.totals.revenue),
      icon: DollarSign,
      color: 'bg-tchop-100 text-tchop-600',
    },
    {
      label: 'Commandes',
      value: String(data.totals.orders),
      icon: ShoppingCart,
      color: 'bg-gold-100 text-gold-600',
    },
    {
      label: 'Panier moyen',
      value: formatPrice(data.totals.avgOrderValue),
      icon: Receipt,
      color: 'bg-sand-200 text-sand-600',
    },
    {
      label: 'Commandes payées',
      value: String(data.totals.paidOrders),
      icon: TrendingUp,
      color: 'bg-tchop-100 text-tchop-600',
    },
  ];

  return (
    <div className="space-y-6">
      {/* En-tête + sélecteur */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-2xl text-sand-900">Statistiques</h1>
          <p className="text-sm text-sand-500 mt-0.5">Performance de votre restaurant</p>
        </div>
        <div className="inline-flex bg-white border border-sand-200 rounded-xl p-1 self-start">
          {RANGES.map((r) => (
            <button
              key={r.days}
              onClick={() => setRange(r.days)}
              className={cn(
                'px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors',
                range === r.days ? 'bg-tchop-600 text-white' : 'text-sand-600 hover:bg-sand-100'
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((k) => (
          <Card key={k.label} className="flex items-center gap-3">
            <div className={cn('p-2.5 rounded-xl', k.color)}>
              <k.icon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-lg font-display font-bold text-sand-900 leading-none truncate">
                {k.value}
              </p>
              <p className="text-xs text-sand-500 mt-1">{k.label}</p>
            </div>
          </Card>
        ))}
      </div>

      {/* Graphique de revenus */}
      <Card>
        <CardHeader>
          <CardTitle>Revenus par jour</CardTitle>
          {data.bestDay && data.bestDay.revenue > 0 && (
            <span className="inline-flex items-center gap-1 text-xs text-gold-700 bg-gold-50 px-2.5 py-1 rounded-full">
              <Trophy className="w-3.5 h-3.5" />
              Meilleur : {dayLabel(data.bestDay.date)} · {formatPrice(data.bestDay.revenue)}
            </span>
          )}
        </CardHeader>
        {data.totals.revenue === 0 ? (
          <p className="text-sm text-sand-400 text-center py-12">
            Aucun revenu sur cette période.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <div
              className="flex items-end gap-2 h-56 min-w-full pt-4"
              style={{ minWidth: `${data.series.length * 44}px` }}
            >
              {data.series.map((s) => (
                <div key={s.date} className="flex-1 flex flex-col items-center gap-2 group">
                  <div className="relative w-full flex-1 flex items-end">
                    <div
                      className="w-full rounded-t-lg bg-gradient-to-t from-tchop-500 to-tchop-400 transition-all group-hover:from-tchop-600 group-hover:to-tchop-500 min-h-[2px]"
                      style={{ height: `${(s.revenue / maxRevenue) * 100}%` }}
                      title={formatPrice(s.revenue)}
                    />
                    <div className="absolute -top-6 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap text-[11px] font-medium text-sand-700 bg-white shadow-card rounded px-1.5 py-0.5">
                      {formatPrice(s.revenue)}
                    </div>
                  </div>
                  <span className="text-[10px] text-sand-400 whitespace-nowrap">{dayLabel(s.date)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top produits */}
        <Card>
          <CardHeader>
            <CardTitle>🏆 Plats les plus vendus</CardTitle>
          </CardHeader>
          {data.topProducts.length === 0 ? (
            <p className="text-sm text-sand-400 text-center py-6">Aucune vente sur la période</p>
          ) : (
            <div className="space-y-3">
              {data.topProducts.map((p, i) => {
                const max = data.topProducts[0].totalSold || 1;
                return (
                  <div key={i} className="flex items-center gap-3">
                    <span className="w-6 h-6 shrink-0 rounded-lg bg-tchop-100 text-tchop-700 text-xs font-bold flex items-center justify-center">
                      {i + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-sm text-sand-900 truncate">{p.name}</span>
                        <span className="text-xs font-semibold text-sand-600 whitespace-nowrap">
                          {p.totalSold}
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-sand-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-tchop-500"
                          style={{ width: `${(p.totalSold / max) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* Revenus par moyen de paiement */}
        <Card>
          <CardHeader>
            <CardTitle>💰 Revenus par paiement</CardTitle>
          </CardHeader>
          {data.revenueBreakdown.length === 0 ? (
            <p className="text-sm text-sand-400 text-center py-6">Aucun paiement sur la période</p>
          ) : (
            <div className="space-y-3">
              {data.revenueBreakdown.map((r, i) => {
                const pct = data.totals.revenue > 0 ? (r.amount / data.totals.revenue) * 100 : 0;
                return (
                  <div key={i}>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-sm text-sand-700">{r.method}</span>
                      <span className="text-sm font-display font-semibold text-sand-900">
                        {formatPrice(r.amount)}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-sand-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gold-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>

      {/* Répartition des statuts */}
      <Card>
        <CardHeader>
          <CardTitle>Répartition des commandes</CardTitle>
        </CardHeader>
        {Object.keys(data.statusCounts).length === 0 ? (
          <p className="text-sm text-sand-400 text-center py-6">Aucune commande sur la période</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {Object.entries(data.statusCounts)
              .sort((a, b) => b[1] - a[1])
              .map(([status, count]) => (
                <div
                  key={status}
                  className="flex items-center gap-2 bg-sand-50 border border-sand-100 rounded-xl px-3 py-2"
                >
                  <span className="font-display font-bold text-sand-900">{count}</span>
                  <span className="text-sm text-sand-500">
                    {ORDER_STATUS_LABELS[status] ?? status}
                  </span>
                </div>
              ))}
          </div>
        )}
      </Card>
    </div>
  );
}
