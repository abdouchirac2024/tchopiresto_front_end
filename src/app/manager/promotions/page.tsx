'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Percent,
  Ticket,
  AlertTriangle,
  Tag,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { cn, formatPrice } from '@/lib/utils';

interface Coupon {
  id: number;
  code: string;
  type: 'percentage' | 'fixed';
  value: number;
  minOrder: number | null;
  maxUses: number | null;
  usedCount: number;
  isActive: boolean;
  startsAt: string | null;
  expiresAt: string | null;
}

const EMPTY = {
  code: '',
  type: 'percentage' as 'percentage' | 'fixed',
  value: '',
  minOrder: '',
  maxUses: '',
  isActive: true,
  startsAt: '',
  expiresAt: '',
};

function couponState(c: Coupon): { label: string; variant: 'green' | 'gold' | 'red' | 'gray' } {
  if (!c.isActive) return { label: 'Inactif', variant: 'gray' };
  const now = Date.now();
  if (c.expiresAt && new Date(c.expiresAt).getTime() < now) return { label: 'Expiré', variant: 'red' };
  if (c.startsAt && new Date(c.startsAt).getTime() > now) return { label: 'Programmé', variant: 'gold' };
  if (c.maxUses != null && c.usedCount >= c.maxUses) return { label: 'Épuisé', variant: 'red' };
  return { label: 'Actif', variant: 'green' };
}

export default function PromotionsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);

  const [editing, setEditing] = useState<Coupon | null>(null);
  const [isFormOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState({ ...EMPTY });
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [toDelete, setToDelete] = useState<Coupon | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch('/api/coupons');
      const data = await res.json();
      setCoupons(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const stats = useMemo(
    () => ({
      total: coupons.length,
      active: coupons.filter((c) => couponState(c).label === 'Actif').length,
      uses: coupons.reduce((s, c) => s + c.usedCount, 0),
    }),
    [coupons]
  );

  function openCreate() {
    setEditing(null);
    setForm({ ...EMPTY });
    setFormError('');
    setFormOpen(true);
  }

  function openEdit(c: Coupon) {
    setEditing(c);
    setForm({
      code: c.code,
      type: c.type,
      value: String(c.value),
      minOrder: c.minOrder != null ? String(c.minOrder) : '',
      maxUses: c.maxUses != null ? String(c.maxUses) : '',
      isActive: c.isActive,
      startsAt: c.startsAt ? c.startsAt.slice(0, 10) : '',
      expiresAt: c.expiresAt ? c.expiresAt.slice(0, 10) : '',
    });
    setFormError('');
    setFormOpen(true);
  }

  async function submitForm(e: React.FormEvent) {
    e.preventDefault();
    if (!form.code.trim()) return setFormError('Le code est obligatoire');
    const val = Number(form.value);
    if (!val || val <= 0) return setFormError('La valeur doit être positive');
    if (form.type === 'percentage' && val > 100) return setFormError('Le pourcentage ne peut dépasser 100');

    setSaving(true);
    setFormError('');
    try {
      const url = editing ? `/api/coupons/${editing.id}` : '/api/coupons';
      const res = await fetch(url, {
        method: editing ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: form.code,
          type: form.type,
          value: val,
          minOrder: form.minOrder || null,
          maxUses: form.maxUses || null,
          isActive: form.isActive,
          startsAt: form.startsAt || null,
          expiresAt: form.expiresAt || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) return setFormError(data.error || 'Erreur');
      setFormOpen(false);
      await load();
    } catch {
      setFormError('Erreur réseau');
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await fetch(`/api/coupons/${toDelete.id}`, { method: 'DELETE' });
      setToDelete(null);
      await load();
    } catch {
      /* noop */
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-2xl text-sand-900">Promotions</h1>
          <p className="text-sm text-sand-500 mt-0.5">Codes de réduction et coupons</p>
        </div>
        <Button onClick={openCreate} className="w-full sm:w-auto">
          <Plus className="w-4 h-4" />
          Nouveau coupon
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {[
          { label: 'Coupons', value: stats.total, icon: Ticket },
          { label: 'Actifs', value: stats.active, icon: Tag },
          { label: 'Utilisations', value: stats.uses, icon: Percent },
        ].map((s) => (
          <Card key={s.label} className="flex items-center gap-3" padding="sm">
            <div className="p-2.5 rounded-xl bg-sand-100 text-sand-600">
              <s.icon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xl font-display font-bold text-sand-900 leading-none">{s.value}</p>
              <p className="text-xs text-sand-500 mt-1">{s.label}</p>
            </div>
          </Card>
        ))}
      </div>

      {/* Liste */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-sand-100 animate-pulse" />
          ))}
        </div>
      ) : coupons.length === 0 ? (
        <Card className="text-center py-14">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-sand-100 text-sand-400 mb-4">
            <Ticket className="w-7 h-7" />
          </div>
          <p className="font-display font-semibold text-sand-900">Aucun coupon</p>
          <p className="text-sm text-sand-500 mt-1">Créez des codes promo pour fidéliser vos clients.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {coupons.map((c) => {
            const state = couponState(c);
            return (
              <Card key={c.id} className="flex flex-col">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 shrink-0 rounded-xl bg-tchop-600 text-white flex items-center justify-center">
                      {c.type === 'percentage' ? (
                        <Percent className="w-5 h-5" />
                      ) : (
                        <Tag className="w-5 h-5" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="font-display font-bold text-sand-900 font-mono truncate">{c.code}</p>
                      <p className="text-sm text-tchop-600 font-semibold">
                        {c.type === 'percentage' ? `-${c.value} %` : `-${formatPrice(c.value)}`}
                      </p>
                    </div>
                  </div>
                  <Badge variant={state.variant}>{state.label}</Badge>
                </div>

                <div className="grid grid-cols-2 gap-2 mt-3 text-xs text-sand-500">
                  <span>Min. commande : {c.minOrder ? formatPrice(c.minOrder) : '—'}</span>
                  <span>
                    Usages : {c.usedCount}
                    {c.maxUses != null ? ` / ${c.maxUses}` : ''}
                  </span>
                  {c.startsAt && <span>Début : {c.startsAt.slice(0, 10)}</span>}
                  {c.expiresAt && <span>Fin : {c.expiresAt.slice(0, 10)}</span>}
                </div>

                <div className="flex items-center gap-1 mt-3 pt-3 border-t border-sand-100">
                  <div className="flex-1" />
                  <button
                    onClick={() => openEdit(c)}
                    className="p-1.5 rounded-lg text-sand-500 hover:bg-tchop-50 hover:text-tchop-600 transition-colors"
                    title="Modifier"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setToDelete(c)}
                    className="p-1.5 rounded-lg text-sand-500 hover:bg-fire-50 hover:text-fire-600 transition-colors"
                    title="Supprimer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Modal création / édition */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Modifier le coupon' : 'Nouveau coupon'}
      >
        <form onSubmit={submitForm} className="space-y-4">
          <Input
            label="Code"
            value={form.code}
            onChange={(e) => setForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))}
            placeholder="BIENVENUE10"
            className="font-mono"
            autoFocus
          />

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-sand-700 mb-1.5">Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm((f) => ({ ...f, type: e.target.value as 'percentage' | 'fixed' }))}
                className="input"
              >
                <option value="percentage">Pourcentage (%)</option>
                <option value="fixed">Montant fixe (XAF)</option>
              </select>
            </div>
            <Input
              label={form.type === 'percentage' ? 'Réduction (%)' : 'Réduction (XAF)'}
              type="number"
              min={0}
              value={form.value}
              onChange={(e) => setForm((f) => ({ ...f, value: e.target.value }))}
              placeholder={form.type === 'percentage' ? '10' : '500'}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Min. commande (XAF)"
              type="number"
              min={0}
              value={form.minOrder}
              onChange={(e) => setForm((f) => ({ ...f, minOrder: e.target.value }))}
              placeholder="Optionnel"
            />
            <Input
              label="Nombre max d'usages"
              type="number"
              min={0}
              value={form.maxUses}
              onChange={(e) => setForm((f) => ({ ...f, maxUses: e.target.value }))}
              placeholder="Illimité"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Début (optionnel)"
              type="date"
              value={form.startsAt}
              onChange={(e) => setForm((f) => ({ ...f, startsAt: e.target.value }))}
            />
            <Input
              label="Expiration (optionnel)"
              type="date"
              value={form.expiresAt}
              onChange={(e) => setForm((f) => ({ ...f, expiresAt: e.target.value }))}
            />
          </div>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
              className="w-4 h-4 rounded border-sand-300 text-tchop-600 focus:ring-tchop-500/30"
            />
            <span className="text-sm text-sand-700">Coupon actif</span>
          </label>

          {formError && (
            <div className="flex items-start gap-2 text-sm text-fire-600 bg-fire-50 rounded-xl px-3 py-2.5">
              <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div className="flex gap-3 pt-1">
            <Button type="button" variant="secondary" className="flex-1" onClick={() => setFormOpen(false)}>
              Annuler
            </Button>
            <Button type="submit" className="flex-1" loading={saving}>
              {editing ? 'Enregistrer' : 'Créer'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal suppression */}
      <Modal isOpen={!!toDelete} onClose={() => setToDelete(null)} title="Supprimer le coupon" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-sand-700">
            Supprimer le coupon <span className="font-semibold text-sand-900 font-mono">{toDelete?.code}</span> ?
            Cette action est irréversible.
          </p>
          <div className="flex gap-3">
            <Button variant="secondary" className="flex-1" onClick={() => setToDelete(null)}>
              Annuler
            </Button>
            <Button variant="danger" className="flex-1" loading={deleting} onClick={confirmDelete}>
              Supprimer
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
