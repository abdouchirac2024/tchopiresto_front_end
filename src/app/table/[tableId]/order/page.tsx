'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useParams } from 'next/navigation';
import { Check, Clock, ChefHat, UtensilsCrossed, CreditCard } from 'lucide-react';
import { getSocket } from '@/lib/socket';
import { formatPrice, ORDER_STATUS_LABELS } from '@/lib/utils';

const STEPS = [
  { status: 'pending',   label: 'Envoyée',        icon: Check },
  { status: 'confirmed', label: 'Confirmée',      icon: Check },
  { status: 'preparing', label: 'En préparation', icon: ChefHat },
  { status: 'ready',     label: 'Prête',          icon: UtensilsCrossed },
  { status: 'served',    label: 'Servie',         icon: UtensilsCrossed },
  { status: 'paid',      label: 'Payée',          icon: CreditCard },
];

export default function OrderTrackingPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const tableId = Number(params.tableId);
  const orderId = searchParams.get('id');

  const [order, setOrder] = useState<any>(null);
  const [currentStatus, setCurrentStatus] = useState('pending');

  useEffect(() => {
    if (orderId) loadOrder();
  }, [orderId]);

  useEffect(() => {
    const socket = getSocket();
    socket.emit('join:table', String(tableId));

    socket.on('order:status', (data) => {
      if (data.orderId === Number(orderId)) {
        setCurrentStatus(data.status);
      }
    });

    socket.on('item:ready', (data) => {
      if (data.orderId === Number(orderId)) {
        setCurrentStatus('ready');
      }
    });

    return () => {
      socket.off('order:status');
      socket.off('item:ready');
    };
  }, [orderId, tableId]);

  async function loadOrder() {
    try {
      const res = await fetch(`/api/orders/${orderId}`);
      const data = await res.json();
      setOrder(data);
      setCurrentStatus(data.status);
    } catch (err) {
      console.error(err);
    }
  }

  const currentStepIndex = STEPS.findIndex((s) => s.status === currentStatus);

  return (
    <div className="px-4 pt-6 pb-8">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-tchop-100 text-tchop-600 mb-4">
          {currentStatus === 'cancelled' ? (
            <span className="text-2xl">❌</span>
          ) : (
            <Clock className="w-8 h-8" />
          )}
        </div>
        <h1 className="font-display text-xl font-bold text-sand-900 mb-1">
          {currentStatus === 'cancelled' ? 'Commande annulée' : 'Suivi de commande'}
        </h1>
        <p className="text-sm text-sand-500">
          Table {tableId} · {order?.orderNo || '...'}
        </p>
      </div>

      {/* Progress Steps */}
      {currentStatus !== 'cancelled' && (
        <div className="relative mb-8 px-4">
          {STEPS.map((step, idx) => {
            const isActive = idx <= currentStepIndex;
            const isCurrent = idx === currentStepIndex;
            const Icon = step.icon;

            return (
              <div key={step.status} className="flex items-start gap-4 mb-0 last:mb-0">
                {/* Dot & Line */}
                <div className="flex flex-col items-center">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-all ${
                      isCurrent
                        ? 'bg-tchop-600 text-white shadow-card-lg ring-4 ring-tchop-100'
                        : isActive
                          ? 'bg-tchop-200 text-tchop-700'
                          : 'bg-sand-100 text-sand-400'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  {idx < STEPS.length - 1 && (
                    <div
                      className={`w-0.5 h-8 my-1 ${
                        isActive ? 'bg-tchop-300' : 'bg-sand-200'
                      }`}
                    />
                  )}
                </div>

                {/* Label */}
                <div className="pt-2">
                  <p
                    className={`text-sm font-medium ${
                      isCurrent ? 'text-tchop-600' : isActive ? 'text-sand-700' : 'text-sand-400'
                    }`}
                  >
                    {step.label}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Order items */}
      {order?.items && (
        <div className="card">
          <h2 className="font-display font-semibold text-sand-900 mb-3">Votre commande</h2>
          <div className="divide-y divide-sand-100">
            {order.items.map((item: any) => (
              <div key={item.id} className="flex items-center justify-between py-3">
                <div>
                  <span className="text-sm text-sand-900">{item.product?.name || 'Plat'}</span>
                  <span className="text-xs text-sand-400 ml-2">×{item.quantity}</span>
                </div>
                <span className="text-sm font-medium text-sand-700">
                  {formatPrice(item.unitPrice * item.quantity)}
                </span>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between pt-3 mt-3 border-t border-sand-200">
            <span className="font-medium text-sand-900">Total</span>
            <span className="font-display text-lg font-bold text-tchop-600">
              {formatPrice(order.total)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
