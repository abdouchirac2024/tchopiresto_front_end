'use client';

import { useEffect, useState } from 'react';
import { CreditCard, Banknote, Smartphone, Receipt, CheckCircle } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { OrderBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { formatPrice } from '@/lib/utils';
import { getSocket } from '@/lib/socket';

const PAYMENT_ICONS: Record<string, any> = {
  cash: Banknote,
  mtn_momo: Smartphone,
  orange_money: Smartphone,
  card: CreditCard,
};

export default function CashierPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [paymentMethods, setPaymentMethods] = useState<any[]>([]);
  const [selectedMethod, setSelectedMethod] = useState<number | null>(null);
  const [received, setReceived] = useState('');
  const [paying, setPaying] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    loadOrders();

    const socket = getSocket();
    socket.emit('join:room', 'cashier');
    socket.on('bill:request', () => loadOrders());
    socket.on('order:status', () => loadOrders());

    return () => {
      socket.off('bill:request');
      socket.off('order:status');
    };
  }, []);

  async function loadOrders() {
    try {
      const res = await fetch('/api/orders');
      const data = await res.json();
      if (Array.isArray(data)) {
        setOrders(data.filter((o: any) => ['served', 'ready'].includes(o.status)));
      }

      const methodsRes = await fetch('/api/menu'); // temporary — ideally separate endpoint
      // Load payment methods from seed
      setPaymentMethods([
        { id: 1, code: 'cash', label: 'Espèces' },
        { id: 2, code: 'mtn_momo', label: 'MTN MoMo' },
        { id: 3, code: 'orange_money', label: 'Orange Money' },
        { id: 4, code: 'card', label: 'Carte bancaire' },
      ]);
    } catch (err) {
      console.error(err);
    }
  }

  function openPayment(order: any) {
    setSelectedOrder(order);
    setSelectedMethod(null);
    setReceived('');
    setSuccess(false);
    setShowModal(true);
  }

  async function handlePayment() {
    if (!selectedOrder || !selectedMethod) return;
    setPaying(true);

    try {
      const res = await fetch('/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: selectedOrder.id,
          paymentMethodId: selectedMethod,
          amount: selectedOrder.total,
          received: received ? Number(received) : selectedOrder.total,
          cashierId: 4, // Paul
        }),
      });

      if (res.ok) {
        setSuccess(true);
        setTimeout(() => {
          setShowModal(false);
          loadOrders();
        }, 2000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setPaying(false);
    }
  }

  const change = received ? Math.max(0, Number(received) - (selectedOrder?.total || 0)) : 0;

  return (
    <div className="space-y-6">
      {/* Orders to collect */}
      <Card>
        <CardHeader>
          <CardTitle>Commandes à encaisser</CardTitle>
          <span className="text-sm text-sand-500">{orders.length} commande(s)</span>
        </CardHeader>

        {orders.length === 0 ? (
          <p className="text-sm text-sand-400 text-center py-8">
            Aucune commande à encaisser pour le moment
          </p>
        ) : (
          <div className="divide-y divide-sand-100">
            {orders.map((order) => (
              <div
                key={order.id}
                className="flex items-center justify-between py-3 cursor-pointer hover:bg-sand-50 -mx-5 px-5 transition-colors"
                onClick={() => openPayment(order)}
              >
                <div>
                  <p className="text-sm font-medium text-sand-900">
                    Table {order.table?.number} · {order.orderNo}
                  </p>
                  <p className="text-xs text-sand-500 mt-0.5">
                    {order.items?.length || 0} plat(s)
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-display font-bold text-sand-900">
                    {formatPrice(order.total)}
                  </span>
                  <Button size="sm" variant="gold">
                    <CreditCard className="w-3.5 h-3.5" />
                    Encaisser
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Payment Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={success ? '' : `Encaisser — Table ${selectedOrder?.table?.number}`}
        size="md"
      >
        {success ? (
          <div className="text-center py-8">
            <CheckCircle className="w-16 h-16 text-tchop-500 mx-auto mb-4" />
            <h3 className="font-display text-xl font-bold text-sand-900 mb-2">
              Paiement enregistré !
            </h3>
            {change > 0 && (
              <p className="text-lg text-gold-600 font-display font-semibold">
                Rendu : {formatPrice(change)}
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-5">
            {/* Total */}
            <div className="text-center py-3 bg-sand-50 rounded-xl">
              <p className="text-sm text-sand-500">Montant à encaisser</p>
              <p className="font-display text-3xl font-bold text-sand-900 mt-1">
                {formatPrice(selectedOrder?.total || 0)}
              </p>
            </div>

            {/* Payment method */}
            <div>
              <p className="text-sm font-medium text-sand-700 mb-2">Moyen de paiement</p>
              <div className="grid grid-cols-2 gap-2">
                {paymentMethods.map((m) => {
                  const Icon = PAYMENT_ICONS[m.code] || CreditCard;
                  return (
                    <button
                      key={m.id}
                      onClick={() => setSelectedMethod(m.id)}
                      className={`flex items-center gap-2 p-3 rounded-xl border-2 text-sm font-medium transition-all ${
                        selectedMethod === m.id
                          ? 'border-tchop-500 bg-tchop-50 text-tchop-700'
                          : 'border-sand-200 text-sand-600 hover:border-sand-300'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {m.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Amount received (for cash) */}
            {selectedMethod === 1 && (
              <div>
                <label className="block text-sm font-medium text-sand-700 mb-1.5">
                  Montant reçu
                </label>
                <input
                  type="number"
                  value={received}
                  onChange={(e) => setReceived(e.target.value)}
                  placeholder={String(selectedOrder?.total || 0)}
                  className="input text-xl font-display font-bold text-center"
                />
                {change > 0 && (
                  <p className="text-center mt-2 text-gold-600 font-display font-semibold">
                    Rendu : {formatPrice(change)}
                  </p>
                )}
              </div>
            )}

            {/* Submit */}
            <Button
              className="w-full"
              size="lg"
              disabled={!selectedMethod}
              loading={paying}
              onClick={handlePayment}
            >
              <Receipt className="w-4 h-4" />
              Confirmer le paiement
            </Button>
          </div>
        )}
      </Modal>
    </div>
  );
}
