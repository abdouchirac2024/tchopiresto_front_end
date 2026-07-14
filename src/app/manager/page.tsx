'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  DollarSign,
  ShoppingCart,
  Grid3X3,
  XCircle,
  TrendingUp,
  UtensilsCrossed,
} from 'lucide-react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { formatPrice } from '@/lib/utils';

interface Stats {
  today: {
    orders: number;
    revenue: number;
    cancellations: number;
    activeOrders: number;
  };
  tables: {
    occupied: number;
    total: number;
  };
  topProducts: Array<{ name: string; totalSold: number }>;
  revenueBreakdown: Array<{ method: string; amount: number }>;
}

export default function ManagerDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    loadStats();
    const interval = setInterval(loadStats, 30000);
    return () => clearInterval(interval);
  }, []);

  async function loadStats() {
    try {
      const res = await fetch('/api/admin/stats');
      setStats(await res.json());
    } catch (err) {
      console.error(err);
    }
  }

  if (!stats) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <p className="text-sand-400">Chargement des statistiques...</p>
      </div>
    );
  }

  const statCards = [
    {
      label: "Chiffre d'affaires",
      value: formatPrice(stats.today.revenue),
      icon: DollarSign,
      color: 'bg-tchop-100 text-tchop-600',
    },
    {
      label: 'Commandes du jour',
      value: String(stats.today.orders),
      icon: ShoppingCart,
      color: 'bg-gold-100 text-gold-600',
    },
    {
      label: 'Tables occupées',
      value: `${stats.tables.occupied} / ${stats.tables.total}`,
      icon: Grid3X3,
      color: 'bg-sand-200 text-sand-600',
    },
    {
      label: 'Annulations',
      value: String(stats.today.cancellations),
      icon: XCircle,
      color: 'bg-fire-100 text-fire-600',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Quick stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((s) => (
          <Card key={s.label} className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl ${s.color}`}>
              <s.icon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xl font-display font-bold text-sand-900">{s.value}</p>
              <p className="text-xs text-sand-500">{s.label}</p>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top products */}
        <Card>
          <CardHeader>
            <CardTitle>🏆 Plats les plus vendus</CardTitle>
          </CardHeader>
          {stats.topProducts.length === 0 ? (
            <p className="text-sm text-sand-400 text-center py-4">Aucune vente aujourd'hui</p>
          ) : (
            <div className="space-y-3">
              {stats.topProducts.map((p, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-lg bg-tchop-100 text-tchop-700 text-xs font-bold flex items-center justify-center">
                    {i + 1}
                  </span>
                  <span className="flex-1 text-sm text-sand-900">{p.name}</span>
                  <span className="text-sm font-display font-semibold text-sand-600">
                    {p.totalSold} vendu(s)
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Revenue by method */}
        <Card>
          <CardHeader>
            <CardTitle>💰 Revenus par moyen de paiement</CardTitle>
          </CardHeader>
          {stats.revenueBreakdown.length === 0 ? (
            <p className="text-sm text-sand-400 text-center py-4">Aucun paiement aujourd'hui</p>
          ) : (
            <div className="space-y-3">
              {stats.revenueBreakdown.map((r, i) => (
                <div key={i} className="flex items-center justify-between">
                  <span className="text-sm text-sand-700">{r.method}</span>
                  <span className="font-display font-semibold text-sand-900">
                    {formatPrice(r.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          { href: '/manager/menu',       label: 'Gérer le menu',       icon: UtensilsCrossed },
          { href: '/manager/tables',     label: 'Gérer les tables',    icon: Grid3X3 },
          { href: '/manager/stats',      label: 'Voir les stats',      icon: TrendingUp },
        ].map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="card flex items-center gap-3 hover:scale-[1.02] transition-transform"
          >
            <div className="p-2 rounded-lg bg-sand-100">
              <link.icon className="w-5 h-5 text-sand-600" />
            </div>
            <span className="text-sm font-medium text-sand-900">{link.label}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
