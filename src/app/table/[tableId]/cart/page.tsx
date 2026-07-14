'use client';

import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Minus, Plus, Trash2, Send } from 'lucide-react';
import { useCartStore } from '@/stores/cart-store';
import { formatPrice } from '@/lib/utils';
import { getSocket } from '@/lib/socket';
import { Button } from '@/components/ui/Button';
import { useState } from 'react';

export default function CartPage() {
  const params = useParams();
  const router = useRouter();
  const tableId = Number(params.tableId);

  const { items, updateQuantity, removeItem, getTotal, clearCart } = useCartStore();
  const [sending, setSending] = useState(false);
  const [note, setNote] = useState('');

  const total = getTotal();

  async function handleOrder() {
    if (items.length === 0) return;
    setSending(true);

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tableId,
          note,
          items: items.map((item) => ({
            productId: item.product.id,
            quantity: item.quantity,
            note: item.note,
            options: item.selectedOptions,
          })),
        }),
      });

      const order = await res.json();

      if (res.ok) {
        // Notifier via Socket.IO
        const socket = getSocket();
        socket.emit('order:new', {
          orderId: order.id,
          orderNo: order.orderNo,
          tableId,
          tableNumber: tableId,
          items: items.map((i) => ({
            productName: i.product.name,
            quantity: i.quantity,
            note: i.note,
          })),
          total,
        });

        clearCart();
        router.push(`/table/${tableId}/order?id=${order.id}`);
      }
    } catch (err) {
      console.error('Erreur commande:', err);
    } finally {
      setSending(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="px-4 pt-8 text-center">
        <p className="text-4xl mb-4">🛒</p>
        <h2 className="font-display font-semibold text-lg text-sand-900 mb-2">
          Votre panier est vide
        </h2>
        <p className="text-sm text-sand-500 mb-6">Ajoutez des plats depuis le menu</p>
        <Button variant="secondary" onClick={() => router.back()}>
          <ArrowLeft className="w-4 h-4" />
          Retour au menu
        </Button>
      </div>
    );
  }

  return (
    <div className="px-4 pt-4 pb-32">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => router.back()} className="p-2 rounded-xl hover:bg-sand-100 transition-colors">
          <ArrowLeft className="w-5 h-5 text-sand-600" />
        </button>
        <div>
          <h1 className="font-display text-xl font-bold text-sand-900">Votre panier</h1>
          <p className="text-sm text-sand-500">Table {tableId}</p>
        </div>
      </div>

      {/* Items */}
      <div className="flex flex-col gap-3 mb-6">
        {items.map((item) => (
          <div key={item.product.id} className="card p-4 flex items-center gap-3">
            <div className="flex-1 min-w-0">
              <h3 className="font-medium text-sand-900 text-sm truncate">{item.product.name}</h3>
              <p className="text-sm text-tchop-600 font-display font-semibold mt-0.5">
                {formatPrice(item.product.price)}
              </p>
              {item.note && (
                <p className="text-xs text-sand-400 mt-1 italic">📝 {item.note}</p>
              )}
            </div>

            {/* Quantity controls */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                className="w-8 h-8 rounded-lg border border-sand-200 flex items-center justify-center hover:bg-sand-100 transition-colors"
              >
                <Minus className="w-3 h-3" />
              </button>
              <span className="w-6 text-center text-sm font-semibold">{item.quantity}</span>
              <button
                onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                className="w-8 h-8 rounded-lg border border-sand-200 flex items-center justify-center hover:bg-sand-100 transition-colors"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>

            {/* Remove */}
            <button
              onClick={() => removeItem(item.product.id)}
              className="p-2 text-fire-500 hover:bg-fire-50 rounded-lg transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      {/* Note */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-sand-700 mb-1.5">
          Note pour le serveur (optionnel)
        </label>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Allergies, préférences..."
          rows={2}
          className="input resize-none"
        />
      </div>

      {/* Total & Submit */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-sand-100 p-4">
        <div className="max-w-lg mx-auto">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sand-600">Total</span>
            <span className="font-display text-xl font-bold text-sand-900">
              {formatPrice(total)}
            </span>
          </div>
          <Button
            className="w-full"
            size="lg"
            loading={sending}
            onClick={handleOrder}
          >
            <Send className="w-4 h-4" />
            Valider la commande
          </Button>
        </div>
      </div>
    </div>
  );
}
