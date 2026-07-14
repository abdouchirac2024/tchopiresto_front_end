'use client';

import { useEffect, useState, useCallback } from 'react';
import { Clock, Check, ChefHat, AlertTriangle } from 'lucide-react';
import { cn, timeAgo, formatTime } from '@/lib/utils';
import { getSocket } from '@/lib/socket';
import { Button } from '@/components/ui/Button';

interface KitchenOrder {
  id: number;
  orderNo: string;
  tableId: number;
  table: { number: number };
  status: string;
  items: Array<{
    id: number;
    quantity: number;
    note?: string;
    status: string;
    product: { id: number; name: string };
  }>;
  createdAt: string;
}

const COLUMNS = [
  { key: 'pending',   label: 'À faire',        icon: Clock,     color: 'kds-column-pending' },
  { key: 'preparing', label: 'En préparation', icon: ChefHat,   color: 'kds-column-preparing' },
  { key: 'ready',     label: 'Prêts',          icon: Check,     color: 'kds-column-ready' },
];

export default function KitchenPage() {
  const [orders, setOrders] = useState<KitchenOrder[]>([]);

  const loadOrders = useCallback(async () => {
    try {
      const res = await fetch('/api/orders');
      const data = await res.json();
      if (Array.isArray(data)) {
        setOrders(
          data.filter((o: any) =>
            ['pending', 'confirmed', 'preparing', 'ready'].includes(o.status)
          )
        );
      }
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    loadOrders();

    const socket = getSocket();
    socket.emit('join:room', 'kitchen');

    socket.on('order:new', () => loadOrders());
    socket.on('order:updated', () => loadOrders());
    socket.on('order:cancelled', () => loadOrders());

    // Auto-refresh every 10s
    const interval = setInterval(loadOrders, 10000);

    return () => {
      socket.off('order:new');
      socket.off('order:updated');
      socket.off('order:cancelled');
      clearInterval(interval);
    };
  }, [loadOrders]);

  async function changeStatus(orderId: number, tableId: number, newStatus: string) {
    try {
      await fetch(`/api/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: newStatus,
          changedById: 3, // Marie (cook)
        }),
      });

      const socket = getSocket();
      socket.emit('order:status', { orderId, tableId, status: newStatus });

      if (newStatus === 'ready') {
        socket.emit('item:ready', { orderId, itemId: 0, tableId });
      }

      loadOrders();
    } catch (err) {
      console.error(err);
    }
  }

  function getOrdersForColumn(columnKey: string): KitchenOrder[] {
    if (columnKey === 'pending') {
      return orders.filter((o) => o.status === 'pending' || o.status === 'confirmed');
    }
    return orders.filter((o) => o.status === columnKey);
  }

  return (
    <div className="h-[calc(100vh-73px)] overflow-hidden">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 h-full">
        {COLUMNS.map((col) => {
          const colOrders = getOrdersForColumn(col.key);
          const Icon = col.icon;

          return (
            <div key={col.key} className={cn('kds-column overflow-y-auto', col.color)}>
              {/* Column header */}
              <div className="flex items-center justify-between mb-3 sticky top-0 bg-inherit py-1">
                <div className="flex items-center gap-2">
                  <Icon className="w-4 h-4 text-sand-600" />
                  <span className="font-display font-semibold text-sand-800 text-sm">
                    {col.label}
                  </span>
                </div>
                <span className="bg-white/80 text-sand-600 text-xs font-bold px-2 py-0.5 rounded-full">
                  {colOrders.length}
                </span>
              </div>

              {/* Order tickets */}
              {colOrders.length === 0 ? (
                <div className="text-center py-12 text-sand-400 text-sm">
                  Aucune commande
                </div>
              ) : (
                colOrders.map((order) => (
                  <div key={order.id} className="order-ticket mb-3">
                    {/* Ticket header */}
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <span className="font-display font-bold text-lg text-sand-900">
                          T{order.table?.number}
                        </span>
                        <span className="text-xs text-sand-400 ml-2">{order.orderNo}</span>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-sand-500">
                        <Clock className="w-3 h-3" />
                        {timeAgo(order.createdAt)}
                      </div>
                    </div>

                    {/* Items */}
                    <div className="space-y-1.5 mb-3">
                      {order.items.map((item) => (
                        <div key={item.id} className="flex items-start gap-2">
                          <span className="font-bold text-sm text-tchop-600 shrink-0">
                            {item.quantity}×
                          </span>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-sand-900 font-medium">{item.product.name}</p>
                            {item.note && (
                              <p className="text-xs text-gold-600 mt-0.5">📝 {item.note}</p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                      {col.key === 'pending' && (
                        <>
                          <Button
                            size="sm"
                            variant="primary"
                            className="flex-1 text-xs"
                            onClick={() => changeStatus(order.id, order.tableId, 'preparing')}
                          >
                            <ChefHat className="w-3.5 h-3.5" />
                            Préparer
                          </Button>
                          <Button
                            size="sm"
                            variant="danger"
                            className="text-xs"
                            onClick={() => changeStatus(order.id, order.tableId, 'refused')}
                          >
                            <AlertTriangle className="w-3.5 h-3.5" />
                          </Button>
                        </>
                      )}
                      {col.key === 'preparing' && (
                        <Button
                          size="sm"
                          variant="gold"
                          className="flex-1 text-xs"
                          onClick={() => changeStatus(order.id, order.tableId, 'ready')}
                        >
                          <Check className="w-3.5 h-3.5" />
                          Prêt !
                        </Button>
                      )}
                      {col.key === 'ready' && (
                        <div className="flex items-center gap-2 text-xs text-tchop-600 font-medium">
                          <Check className="w-4 h-4" />
                          En attente du serveur
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
