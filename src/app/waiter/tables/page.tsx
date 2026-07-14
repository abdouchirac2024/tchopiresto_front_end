'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { cn, formatPrice } from '@/lib/utils';

export default function FloorPlanPage() {
  const [tables, setTables] = useState<any[]>([]);

  useEffect(() => {
    loadTables();
    const interval = setInterval(loadTables, 5000);
    return () => clearInterval(interval);
  }, []);

  async function loadTables() {
    try {
      const res = await fetch('/api/tables');
      setTables(await res.json());
    } catch (err) {
      console.error(err);
    }
  }

  const statusColors = {
    free:     { bg: 'bg-tchop-100 border-tchop-300', text: 'text-tchop-700', dot: 'bg-tchop-400', label: 'Libre' },
    occupied: { bg: 'bg-gold-50 border-gold-300',   text: 'text-gold-700',  dot: 'bg-gold-500',  label: 'Occupée' },
    billing:  { bg: 'bg-fire-50 border-fire-300',   text: 'text-fire-700',  dot: 'bg-fire-500',  label: 'À encaisser' },
  };

  return (
    <div>
      {/* Legend */}
      <div className="flex gap-4 mb-6">
        {Object.entries(statusColors).map(([key, val]) => (
          <div key={key} className="flex items-center gap-2 text-xs">
            <span className={cn('w-3 h-3 rounded-full', val.dot)} />
            <span className="text-sand-600">{val.label}</span>
          </div>
        ))}
      </div>

      {/* Grid of tables */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {tables.map((table) => {
          const s = statusColors[table.status as keyof typeof statusColors] || statusColors.free;
          const activeOrder = table.orders?.[0];

          return (
            <Link
              key={table.id}
              href={activeOrder ? `/waiter/orders/${activeOrder.id}` : '#'}
              className={cn(
                'rounded-2xl border-2 p-4 transition-all hover:shadow-card-lg cursor-pointer',
                s.bg
              )}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="font-display font-bold text-lg text-sand-900">
                  {table.number}
                </span>
                <span className={cn('w-3 h-3 rounded-full', s.dot)} />
              </div>

              <p className={cn('text-xs font-medium', s.text)}>
                {s.label}
              </p>

              {table.label && (
                <p className="text-xs text-sand-400 mt-0.5">{table.label}</p>
              )}

              <p className="text-xs text-sand-400 mt-1">
                {table.seats} places
              </p>

              {activeOrder && (
                <div className="mt-2 pt-2 border-t border-sand-200">
                  <p className="text-xs text-sand-500">{activeOrder.orderNo}</p>
                  <p className="text-sm font-display font-semibold text-sand-900 mt-0.5">
                    {formatPrice(activeOrder.total)}
                  </p>
                </div>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
