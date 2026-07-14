'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Shield,
  Settings,
  Printer,
  HardDrive,
  ScrollText,
  Database,
  Wifi,
  Server,
  Users,
  ShoppingCart,
  Grid3X3,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Reveal } from '@/components/ui/Reveal';

const adminLinks = [
  { href: '/admin/roles', label: 'Rôles & Permissions', desc: "Configurer les droits d'accès", icon: Shield },
  { href: '/admin/settings', label: 'Paramètres restaurant', desc: 'Nom, devise, taxes, contact', icon: Settings },
  { href: '/admin/printers', label: 'Imprimantes', desc: 'Cuisine et caisse', icon: Printer },
  { href: '/admin/backup', label: 'Sauvegardes', desc: 'Sauvegarder et restaurer la base', icon: HardDrive },
  { href: '/admin/audit', label: "Journal d'audit", desc: 'Historique des actions sensibles', icon: ScrollText },
];

interface Stats {
  today: { orders: number };
  tables: { occupied: number; total: number };
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [userCount, setUserCount] = useState<number | null>(null);

  useEffect(() => {
    fetch('/api/admin/stats').then((r) => r.json()).then(setStats).catch(() => {});
    fetch('/api/admin/users')
      .then((r) => r.json())
      .then((u) => setUserCount(Array.isArray(u) ? u.length : 0))
      .catch(() => {});
  }, []);

  const quick = [
    { label: 'Personnel', value: userCount ?? '—', icon: Users },
    { label: 'Commandes du jour', value: stats?.today.orders ?? '—', icon: ShoppingCart },
    { label: 'Tables', value: stats ? `${stats.tables.occupied}/${stats.tables.total}` : '—', icon: Grid3X3 },
  ];

  return (
    <div className="space-y-6">
      {/* État système */}
      <Reveal from="up">
        <Card className="bg-sand-900 text-white border-none overflow-hidden relative">
          <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-tchop-500/20 blur-3xl" />
          <div className="relative">
            <div className="flex items-center gap-3 mb-4">
              <Server className="w-5 h-5 text-tchop-400" />
              <span className="font-display font-semibold">État du système</span>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-tchop-400 animate-pulse" />
                <span className="text-sm text-sand-300">Serveur actif</span>
              </div>
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-sand-400" />
                <span className="text-sm text-sand-300">SQLite OK</span>
              </div>
              <div className="flex items-center gap-2">
                <Wifi className="w-4 h-4 text-sand-400" />
                <span className="text-sm text-sand-300">Socket.IO actif</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-sand-400">Mode :</span>
                <span className="text-sm text-tchop-400 font-medium">Local (LAN)</span>
              </div>
            </div>
          </div>
        </Card>
      </Reveal>

      {/* Compteurs rapides */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {quick.map((q, i) => (
          <Reveal key={q.label} from="up" delay={i * 90}>
            <Card className="flex items-center gap-3" padding="sm">
              <div className="p-2.5 rounded-xl bg-sand-100 text-sand-600">
                <q.icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xl font-display font-bold text-sand-900 leading-none">{q.value}</p>
                <p className="text-xs text-sand-500 mt-1 truncate">{q.label}</p>
              </div>
            </Card>
          </Reveal>
        ))}
      </div>

      {/* Menu admin */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {adminLinks.map((link, i) => (
          <Reveal key={link.href} from="up" delay={(i % 3) * 90}>
            <Link
              href={link.href}
              className="group h-full card flex items-start gap-4 hover:-translate-y-1 hover:shadow-card-lg transition-all duration-300"
            >
              <div className="p-3 rounded-xl bg-sand-900 text-white group-hover:bg-tchop-600 group-hover:scale-110 transition-all duration-300 shrink-0">
                <link.icon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display font-semibold text-sand-900 group-hover:text-tchop-600 transition-colors">
                  {link.label}
                </h3>
                <p className="text-xs text-sand-500 mt-0.5">{link.desc}</p>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
