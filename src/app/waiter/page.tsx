'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ClipboardList, Grid3X3, Bell, Clock } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { OrderBadge } from '@/components/ui/Badge';
import { formatPrice, formatTime, timeAgo } from '@/lib/utils';
import { getSocket } from '@/lib/socket';

export default function WaiterDashboard() {
  const [orders, setOrders] = useState<any[]>([]);
  const [tables, setTables] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => {
    loadData();

    const socket = getSocket();
    socket.emit('join:room', 'waiters');

    socket.on('order:new', (data) => {
      setNotifications((prev) => [
        { id: Date.now(), type: 'new', message: `Nouvelle commande Table ${data.tableNumber}`, time: new Date() },
        ...prev,
      ]);
      loadData();
    });

    socket.on('item:ready', (data) => {
      setNotifications((prev) => [
        { id: Date.now(), type: 'ready', message: `Plat prêt — Table ${data.tableId}`, time: new Date() },
        ...prev,
      ]);
      loadData();
    });

    socket.on('table:call', (data) => {
      setNotifications((prev) => [
        { id: Date.now(), type: 'call', message: `🔔 Table ${data.tableNumber} vous appelle`, time: new Date() },
        ...prev,
      ]);
    });

    return () => {
      socket.off('order:new');
      socket.off('item:ready');
      socket.off('table:call');
    };
  }, []);

  async function loadData() {
    try {
      const [ordersRes, tablesRes] = await Promise.all([
        fetch('/api/orders?status=pending,confirmed,preparing,ready,served'),
        fetch('/api/tables'),
      ]);
      setOrders(await ordersRes.json());
      setTables(await tablesRes.json());
    } catch (err) {
      console.error(err);
    }
  }

  const activeOrders = Array.isArray(orders)
    ? orders.filter((o) => !['completed', 'cancelled', 'paid'].includes(o.status))
    : [];

  const occupiedTables = Array.isArray(tables)
    ? tables.filter((t: any) => t.status !== 'free')
    : [];

  return (
    <div className="space-y-6">
      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-tchop-100 text-tchop-600">
            <ClipboardList className="w-5 h-5" />
          </div>
          <div>
            <p className="text-2xl font-display font-bold text-sand-900">{activeOrders.length}</p>
            <p className="text-xs text-sand-500">Commandes actives</p>
          </div>
        </Card>

        <Card className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-gold-100 text-gold-600">
            <Grid3X3 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-2xl font-display font-bold text-sand-900">{occupiedTables.length}</p>
            <p className="text-xs text-sand-500">Tables occupées</p>
          </div>
        </Card>

        <Card className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-fire-100 text-fire-600">
            <Bell className="w-5 h-5" />
          </div>
          <div>
            <p className="text-2xl font-display font-bold text-sand-900">{notifications.length}</p>
            <p className="text-xs text-sand-500">Notifications</p>
          </div>
        </Card>

        <Card className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-sand-200 text-sand-600">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-2xl font-display font-bold text-sand-900">
              {new Date().toLocaleTimeString('fr-CM', { hour: '2-digit', minute: '2-digit' })}
            </p>
            <p className="text-xs text-sand-500">Heure</p>
          </div>
        </Card>
      </div>

      {/* Notifications */}
      {notifications.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>🔔 Notifications récentes</CardTitle>
          </CardHeader>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {notifications.slice(0, 8).map((n) => (
              <div
                key={n.id}
                className={`flex items-center gap-3 p-2.5 rounded-xl text-sm ${
                  n.type === 'call' ? 'bg-fire-50 text-fire-700' :
                  n.type === 'ready' ? 'bg-tchop-50 text-tchop-700' :
                  'bg-gold-50 text-gold-700'
                }`}
              >
                <span className="flex-1">{n.message}</span>
                <span className="text-xs opacity-60">{timeAgo(n.time)}</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Active orders list */}
      <Card>
        <CardHeader>
          <CardTitle>Commandes en cours</CardTitle>
          <Link href="/waiter/orders" className="text-sm text-tchop-600 hover:text-tchop-700 font-medium">
            Voir tout →
          </Link>
        </CardHeader>

        {activeOrders.length === 0 ? (
          <p className="text-sm text-sand-400 text-center py-8">Aucune commande active</p>
        ) : (
          <div className="divide-y divide-sand-100">
            {activeOrders.slice(0, 10).map((order) => (
              <Link
                key={order.id}
                href={`/waiter/orders/${order.id}`}
                className="flex items-center justify-between py-3 hover:bg-sand-50 -mx-5 px-5 transition-colors"
              >
                <div>
                  <p className="text-sm font-medium text-sand-900">
                    Table {order.table?.number} · {order.orderNo}
                  </p>
                  <p className="text-xs text-sand-500 mt-0.5">
                    {order.items?.length || 0} plat(s) · {timeAgo(order.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-display font-semibold text-sand-700">
                    {formatPrice(order.total)}
                  </span>
                  <OrderBadge status={order.status} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
