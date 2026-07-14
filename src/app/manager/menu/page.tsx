'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  UtensilsCrossed,
  Clock,
  AlertTriangle,
  Check,
  X,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { cn, formatPrice } from '@/lib/utils';

interface Category {
  id: number;
  name: string;
  icon: string | null;
  isActive: boolean;
}

interface Product {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  prepTime: number | null;
  isAvailable: boolean;
  isActive: boolean;
  categoryId: number;
  category?: { id: number; name: string };
}

const EMPTY_FORM = {
  name: '',
  categoryId: '',
  price: '',
  description: '',
  prepTime: '',
  isAvailable: true,
};

export default function MenuPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<number | 'all'>('all');

  const [editing, setEditing] = useState<Product | null>(null);
  const [isFormOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [toDelete, setToDelete] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const [pRes, cRes] = await Promise.all([
        fetch('/api/products'),
        fetch('/api/categories'),
      ]);
      setProducts(await pRes.json());
      setCategories(await cRes.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (catFilter !== 'all' && p.categoryId !== catFilter) return false;
      if (q && !p.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [products, search, catFilter]);

  const stats = useMemo(
    () => ({
      total: products.length,
      available: products.filter((p) => p.isAvailable).length,
      avgPrice:
        products.length > 0
          ? products.reduce((s, p) => s + p.price, 0) / products.length
          : 0,
    }),
    [products]
  );

  function openCreate() {
    setEditing(null);
    setForm({ ...EMPTY_FORM, categoryId: categories[0]?.id ? String(categories[0].id) : '' });
    setFormError('');
    setFormOpen(true);
  }

  function openEdit(p: Product) {
    setEditing(p);
    setForm({
      name: p.name,
      categoryId: String(p.categoryId),
      price: String(p.price),
      description: p.description ?? '',
      prepTime: p.prepTime != null ? String(p.prepTime) : '',
      isAvailable: p.isAvailable,
    });
    setFormError('');
    setFormOpen(true);
  }

  async function submitForm(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return setFormError('Le nom est obligatoire');
    if (!form.categoryId) return setFormError('Choisissez une catégorie');
    if (!form.price || Number(form.price) < 0) return setFormError('Prix invalide');

    setSaving(true);
    setFormError('');
    try {
      const url = editing ? `/api/products/${editing.id}` : '/api/products';
      const res = await fetch(url, {
        method: editing ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          categoryId: Number(form.categoryId),
          price: Number(form.price),
          description: form.description,
          prepTime: form.prepTime,
          isAvailable: form.isAvailable,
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

  async function toggleAvailable(p: Product) {
    setProducts((prev) =>
      prev.map((x) => (x.id === p.id ? { ...x, isAvailable: !x.isAvailable } : x))
    );
    try {
      await fetch(`/api/products/${p.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isAvailable: !p.isAvailable }),
      });
    } catch {
      load();
    }
  }

  async function confirmDelete() {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await fetch(`/api/products/${toDelete.id}`, { method: 'DELETE' });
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
          <h1 className="font-display font-bold text-2xl text-sand-900">Menu &amp; Plats</h1>
          <p className="text-sm text-sand-500 mt-0.5">Gérez les plats, prix et disponibilités</p>
        </div>
        <Button onClick={openCreate} className="w-full sm:w-auto" disabled={categories.length === 0}>
          <Plus className="w-4 h-4" />
          Nouveau plat
        </Button>
      </div>

      {categories.length === 0 && !loading && (
        <div className="flex items-start gap-2 text-sm text-gold-700 bg-gold-50 rounded-xl px-4 py-3">
          <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>
            Créez d'abord au moins une{' '}
            <Link href="/manager/categories" className="underline font-medium">catégorie</Link>{' '}
            avant d'ajouter des plats.
          </span>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {[
          { label: 'Plats', value: String(stats.total) },
          { label: 'Disponibles', value: String(stats.available) },
          { label: 'Prix moyen', value: formatPrice(stats.avgPrice) },
        ].map((s) => (
          <Card key={s.label} padding="sm">
            <p className="text-xl font-display font-bold text-sand-900 leading-none">{s.value}</p>
            <p className="text-xs text-sand-500 mt-1">{s.label}</p>
          </Card>
        ))}
      </div>

      {/* Filtres */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-sand-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher un plat..."
            className="pl-9"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
          <FilterChip active={catFilter === 'all'} onClick={() => setCatFilter('all')}>
            Toutes
          </FilterChip>
          {categories.map((c) => (
            <FilterChip key={c.id} active={catFilter === c.id} onClick={() => setCatFilter(c.id)}>
              {c.icon} {c.name}
            </FilterChip>
          ))}
        </div>
      </div>

      {/* Liste */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-24 rounded-2xl bg-sand-100 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Card className="text-center py-14">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-sand-100 text-sand-400 mb-4">
            <UtensilsCrossed className="w-7 h-7" />
          </div>
          <p className="font-display font-semibold text-sand-900">Aucun plat</p>
          <p className="text-sm text-sand-500 mt-1">
            {search || catFilter !== 'all'
              ? 'Aucun plat ne correspond à ces filtres.'
              : 'Ajoutez votre premier plat au menu.'}
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filtered.map((p) => (
            <Card
              key={p.id}
              className={cn('flex items-start gap-4', !p.isAvailable && 'opacity-70')}
            >
              <div className="w-14 h-14 shrink-0 rounded-xl bg-gradient-to-br from-tchop-100 to-gold-100 flex items-center justify-center text-2xl">
                🍽️
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Link
                      href={`/manager/menu/${p.id}`}
                      className="font-display font-semibold text-sand-900 hover:text-tchop-600 transition-colors truncate block"
                    >
                      {p.name}
                    </Link>
                    <p className="text-xs text-sand-500 mt-0.5">{p.category?.name}</p>
                  </div>
                  <p className="font-display font-bold text-tchop-600 whitespace-nowrap">
                    {formatPrice(p.price)}
                  </p>
                </div>
                {p.description && (
                  <p className="text-xs text-sand-500 mt-1.5 line-clamp-2">{p.description}</p>
                )}
                <div className="flex items-center gap-2 mt-2.5">
                  {p.prepTime != null && (
                    <span className="inline-flex items-center gap-1 text-xs text-sand-500">
                      <Clock className="w-3.5 h-3.5" /> {p.prepTime} min
                    </span>
                  )}
                  <button
                    onClick={() => toggleAvailable(p)}
                    className={cn(
                      'inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full transition-colors',
                      p.isAvailable
                        ? 'bg-tchop-100 text-tchop-700 hover:bg-tchop-200'
                        : 'bg-sand-200 text-sand-600 hover:bg-sand-300'
                    )}
                  >
                    {p.isAvailable ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                    {p.isAvailable ? 'Disponible' : 'Indisponible'}
                  </button>
                  <div className="flex-1" />
                  <button
                    onClick={() => openEdit(p)}
                    className="p-1.5 rounded-lg text-sand-500 hover:bg-tchop-50 hover:text-tchop-600 transition-colors"
                    title="Modifier"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setToDelete(p)}
                    className="p-1.5 rounded-lg text-sand-500 hover:bg-fire-50 hover:text-fire-600 transition-colors"
                    title="Supprimer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Modal création / édition */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Modifier le plat' : 'Nouveau plat'}
      >
        <form onSubmit={submitForm} className="space-y-4">
          <Input
            label="Nom du plat"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            placeholder="ex. Poulet DG"
            autoFocus
          />

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-sand-700 mb-1.5">Catégorie</label>
              <select
                value={form.categoryId}
                onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))}
                className="input"
              >
                <option value="">— Choisir —</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <Input
              label="Prix (XAF)"
              type="number"
              min={0}
              value={form.price}
              onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
              placeholder="2500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-sand-700 mb-1.5">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Ingrédients, accompagnement..."
              rows={2}
              className="input resize-none"
            />
          </div>

          <Input
            label="Temps de préparation (min)"
            type="number"
            min={0}
            value={form.prepTime}
            onChange={(e) => setForm((f) => ({ ...f, prepTime: e.target.value }))}
            placeholder="15"
          />

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isAvailable}
              onChange={(e) => setForm((f) => ({ ...f, isAvailable: e.target.checked }))}
              className="w-4 h-4 rounded border-sand-300 text-tchop-600 focus:ring-tchop-500/30"
            />
            <span className="text-sm text-sand-700">Disponible à la commande</span>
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
      <Modal isOpen={!!toDelete} onClose={() => setToDelete(null)} title="Supprimer le plat" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-sand-700">
            Supprimer <span className="font-semibold text-sand-900">{toDelete?.name}</span> ? S'il a
            déjà été commandé, il sera simplement désactivé pour préserver l'historique.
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

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'whitespace-nowrap px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors shrink-0',
        active ? 'bg-tchop-600 text-white' : 'bg-white border border-sand-200 text-sand-600 hover:bg-sand-100'
      )}
    >
      {children}
    </button>
  );
}
