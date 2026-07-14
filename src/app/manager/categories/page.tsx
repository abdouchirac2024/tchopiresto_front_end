'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  Tag,
  Package,
  Search,
  AlertTriangle,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';

interface Category {
  id: number;
  name: string;
  slug: string;
  icon: string | null;
  sortOrder: number;
  isActive: boolean;
  _count: { products: number };
}

const EMOJI_SUGGESTIONS = [
  '🍽️', '🍔', '🍕', '🍟', '🥗', '🍗', '🍖', '🐟', '🍤', '🍚',
  '🍜', '🍲', '🥘', '🌶️', '🥤', '🍹', '🍺', '☕', '🍰', '🍦',
  '🥖', '🧀', '🥑', '🍆', '🍩',
];

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Modal création / édition
  const [editing, setEditing] = useState<Category | null>(null);
  const [isFormOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState({ name: '', icon: '', isActive: true });
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  // Modal suppression
  const [toDelete, setToDelete] = useState<Category | null>(null);
  const [deleteError, setDeleteError] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    loadCategories();
  }, []);

  async function loadCategories() {
    setLoading(true);
    try {
      const res = await fetch('/api/categories');
      const data = await res.json();
      setCategories(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter(
      (c) => c.name.toLowerCase().includes(q) || c.slug.includes(q)
    );
  }, [categories, search]);

  const stats = useMemo(
    () => ({
      total: categories.length,
      active: categories.filter((c) => c.isActive).length,
      products: categories.reduce((sum, c) => sum + c._count.products, 0),
    }),
    [categories]
  );

  // ─── Création / édition ───
  function openCreate() {
    setEditing(null);
    setForm({ name: '', icon: '', isActive: true });
    setFormError('');
    setFormOpen(true);
  }

  function openEdit(cat: Category) {
    setEditing(cat);
    setForm({ name: cat.name, icon: cat.icon ?? '', isActive: cat.isActive });
    setFormError('');
    setFormOpen(true);
  }

  async function submitForm(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) {
      setFormError('Le nom est obligatoire');
      return;
    }
    setSaving(true);
    setFormError('');
    try {
      const url = editing ? `/api/categories/${editing.id}` : '/api/categories';
      const res = await fetch(url, {
        method: editing ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || 'Une erreur est survenue');
        return;
      }
      setFormOpen(false);
      await loadCategories();
    } catch {
      setFormError('Erreur réseau');
    } finally {
      setSaving(false);
    }
  }

  // ─── Activation / désactivation ───
  async function toggleActive(cat: Category) {
    // Optimiste
    setCategories((prev) =>
      prev.map((c) => (c.id === cat.id ? { ...c, isActive: !c.isActive } : c))
    );
    try {
      await fetch(`/api/categories/${cat.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !cat.isActive }),
      });
    } catch {
      loadCategories(); // rollback via reload
    }
  }

  // ─── Réordonnancement ───
  async function move(cat: Category, direction: -1 | 1) {
    const ordered = [...categories].sort((a, b) => a.sortOrder - b.sortOrder);
    const index = ordered.findIndex((c) => c.id === cat.id);
    const swapWith = ordered[index + direction];
    if (!swapWith) return;

    // Échange des sortOrder (optimiste)
    const a = { ...cat, sortOrder: swapWith.sortOrder };
    const b = { ...swapWith, sortOrder: cat.sortOrder };
    setCategories((prev) =>
      prev
        .map((c) => (c.id === a.id ? a : c.id === b.id ? b : c))
        .sort((x, y) => x.sortOrder - y.sortOrder)
    );

    try {
      await Promise.all([
        fetch(`/api/categories/${a.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sortOrder: a.sortOrder }),
        }),
        fetch(`/api/categories/${b.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sortOrder: b.sortOrder }),
        }),
      ]);
    } catch {
      loadCategories();
    }
  }

  // ─── Suppression ───
  function askDelete(cat: Category) {
    setToDelete(cat);
    setDeleteError('');
  }

  async function confirmDelete() {
    if (!toDelete) return;
    setDeleting(true);
    setDeleteError('');
    try {
      const res = await fetch(`/api/categories/${toDelete.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) {
        setDeleteError(data.error || 'Suppression impossible');
        return;
      }
      setToDelete(null);
      await loadCategories();
    } catch {
      setDeleteError('Erreur réseau');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* ─── En-tête ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-2xl text-sand-900">Catégories</h1>
          <p className="text-sm text-sand-500 mt-0.5">
            Organisez votre menu par familles de plats
          </p>
        </div>
        <Button onClick={openCreate} className="w-full sm:w-auto">
          <Plus className="w-4 h-4" />
          Nouvelle catégorie
        </Button>
      </div>

      {/* ─── Statistiques ─── */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {[
          { label: 'Catégories', value: stats.total, icon: Tag, color: 'bg-tchop-100 text-tchop-600' },
          { label: 'Actives', value: stats.active, icon: Eye, color: 'bg-gold-100 text-gold-600' },
          { label: 'Produits', value: stats.products, icon: Package, color: 'bg-sand-200 text-sand-600' },
        ].map((s) => (
          <Card key={s.label} className="flex items-center gap-3" padding="sm">
            <div className={cn('p-2.5 rounded-xl', s.color)}>
              <s.icon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xl font-display font-bold text-sand-900 leading-none">{s.value}</p>
              <p className="text-xs text-sand-500 mt-1 truncate">{s.label}</p>
            </div>
          </Card>
        ))}
      </div>

      {/* ─── Recherche ─── */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-sand-400" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher une catégorie..."
          className="pl-9"
        />
      </div>

      {/* ─── Liste ─── */}
      {loading ? (
        <div className="space-y-3">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-[72px] rounded-2xl bg-sand-100 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Card className="text-center py-14">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-sand-100 text-sand-400 mb-4">
            <Tag className="w-7 h-7" />
          </div>
          <p className="font-display font-semibold text-sand-900">
            {search ? 'Aucun résultat' : 'Aucune catégorie'}
          </p>
          <p className="text-sm text-sand-500 mt-1">
            {search
              ? 'Essayez un autre terme de recherche.'
              : 'Créez votre première catégorie pour organiser le menu.'}
          </p>
          {!search && (
            <Button onClick={openCreate} variant="secondary" className="mt-4">
              <Plus className="w-4 h-4" />
              Nouvelle catégorie
            </Button>
          )}
        </Card>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((cat, i) => (
            <Card
              key={cat.id}
              padding="none"
              className={cn(
                'flex items-center gap-3 sm:gap-4 p-3 sm:p-4',
                !cat.isActive && 'opacity-60'
              )}
            >
              {/* Réordonnancement */}
              <div className="flex flex-col shrink-0">
                <button
                  onClick={() => move(cat, -1)}
                  disabled={i === 0 || !!search}
                  title="Monter"
                  className="p-1 rounded text-sand-400 hover:text-sand-700 hover:bg-sand-100 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button
                  onClick={() => move(cat, 1)}
                  disabled={i === filtered.length - 1 || !!search}
                  title="Descendre"
                  className="p-1 rounded text-sand-400 hover:text-sand-700 hover:bg-sand-100 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
              </div>

              {/* Icône */}
              <div className="w-11 h-11 shrink-0 rounded-xl bg-sand-100 flex items-center justify-center text-2xl">
                {cat.icon || '🍽️'}
              </div>

              {/* Infos */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-display font-semibold text-sand-900 truncate">{cat.name}</p>
                  {cat.isActive ? (
                    <Badge variant="green">Active</Badge>
                  ) : (
                    <Badge variant="gray">Masquée</Badge>
                  )}
                </div>
                <p className="text-xs text-sand-500 mt-0.5 truncate">
                  <span className="font-mono">/{cat.slug}</span>
                  <span className="mx-1.5">·</span>
                  {cat._count.products} produit{cat._count.products > 1 ? 's' : ''}
                </p>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => toggleActive(cat)}
                  title={cat.isActive ? 'Masquer' : 'Afficher'}
                  className="p-2 rounded-lg text-sand-500 hover:bg-sand-100 hover:text-sand-800 transition-colors"
                >
                  {cat.isActive ? <Eye className="w-[18px] h-[18px]" /> : <EyeOff className="w-[18px] h-[18px]" />}
                </button>
                <button
                  onClick={() => openEdit(cat)}
                  title="Modifier"
                  className="p-2 rounded-lg text-sand-500 hover:bg-tchop-50 hover:text-tchop-600 transition-colors"
                >
                  <Pencil className="w-[18px] h-[18px]" />
                </button>
                <button
                  onClick={() => askDelete(cat)}
                  title="Supprimer"
                  className="p-2 rounded-lg text-sand-500 hover:bg-fire-50 hover:text-fire-600 transition-colors"
                >
                  <Trash2 className="w-[18px] h-[18px]" />
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* ─── Modal création / édition ─── */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Modifier la catégorie' : 'Nouvelle catégorie'}
      >
        <form onSubmit={submitForm} className="space-y-5">
          <Input
            label="Nom de la catégorie"
            id="cat-name"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            placeholder="ex. Grillades, Boissons, Desserts..."
            autoFocus
          />

          <div>
            <label className="block text-sm font-medium text-sand-700 mb-1.5">Icône</label>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 shrink-0 rounded-xl bg-sand-100 flex items-center justify-center text-2xl">
                {form.icon || '🍽️'}
              </div>
              <Input
                value={form.icon}
                onChange={(e) => setForm((f) => ({ ...f, icon: e.target.value }))}
                placeholder="Emoji, ex. 🍔"
                maxLength={4}
              />
            </div>
            <div className="flex flex-wrap gap-1.5 mt-3">
              {EMOJI_SUGGESTIONS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, icon: emoji }))}
                  className={cn(
                    'w-9 h-9 rounded-lg text-lg flex items-center justify-center transition-colors',
                    form.icon === emoji ? 'bg-tchop-100 ring-2 ring-tchop-500' : 'hover:bg-sand-100'
                  )}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
              className="w-4 h-4 rounded border-sand-300 text-tchop-600 focus:ring-tchop-500/30"
            />
            <span className="text-sm text-sand-700">
              Catégorie active (visible dans le menu client)
            </span>
          </label>

          {formError && (
            <div className="flex items-start gap-2 text-sm text-fire-600 bg-fire-50 rounded-xl px-3 py-2.5">
              <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div className="flex gap-3 pt-1">
            <Button
              type="button"
              variant="secondary"
              className="flex-1"
              onClick={() => setFormOpen(false)}
            >
              Annuler
            </Button>
            <Button type="submit" className="flex-1" loading={saving}>
              {editing ? 'Enregistrer' : 'Créer'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* ─── Modal suppression ─── */}
      <Modal
        isOpen={!!toDelete}
        onClose={() => setToDelete(null)}
        title="Supprimer la catégorie"
        size="sm"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 shrink-0 rounded-xl bg-fire-100 text-fire-600 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <p className="text-sm text-sand-700">
              Voulez-vous vraiment supprimer la catégorie{' '}
              <span className="font-semibold text-sand-900">{toDelete?.name}</span> ?
              Cette action est irréversible.
            </p>
          </div>

          {deleteError && (
            <div className="flex items-start gap-2 text-sm text-fire-600 bg-fire-50 rounded-xl px-3 py-2.5">
              <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{deleteError}</span>
            </div>
          )}

          <div className="flex gap-3">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => setToDelete(null)}
            >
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
