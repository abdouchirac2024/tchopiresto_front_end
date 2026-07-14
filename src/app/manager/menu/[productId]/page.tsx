'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Save, Trash2, AlertTriangle, Check } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { cn, formatPrice } from '@/lib/utils';

interface Category {
  id: number;
  name: string;
}

interface Product {
  id: number;
  name: string;
  price: number;
  description: string | null;
  prepTime: number | null;
  categoryId: number;
  isAvailable: boolean;
  isActive: boolean;
  tags: string[];
  allergens: string[];
}

const TAGS: { code: string; label: string }[] = [
  { code: 'vegetarian', label: 'Végétarien' },
  { code: 'spicy', label: 'Épicé' },
  { code: 'no_pork', label: 'Sans porc' },
  { code: 'popular', label: 'Populaire' },
  { code: 'new', label: 'Nouveau' },
];

const ALLERGENS: { code: string; label: string }[] = [
  { code: 'gluten', label: 'Gluten' },
  { code: 'lactose', label: 'Lactose' },
  { code: 'egg', label: 'Œuf' },
  { code: 'peanut', label: 'Arachide' },
  { code: 'seafood', label: 'Fruits de mer' },
  { code: 'soy', label: 'Soja' },
];

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.productId as string;

  const [product, setProduct] = useState<Product | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [toDelete, setToDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [pRes, cRes] = await Promise.all([
          fetch(`/api/products/${id}`),
          fetch('/api/categories'),
        ]);
        if (!pRes.ok) {
          setNotFound(true);
          return;
        }
        setProduct(await pRes.json());
        setCategories(await cRes.json());
      } catch {
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  function update<K extends keyof Product>(key: K, value: Product[K]) {
    setProduct((p) => (p ? { ...p, [key]: value } : p));
    setSaved(false);
  }

  function toggleIn(list: string[], code: string): string[] {
    return list.includes(code) ? list.filter((x) => x !== code) : [...list, code];
  }

  async function save() {
    if (!product) return;
    if (!product.name.trim()) return setError('Le nom est obligatoire');
    setSaving(true);
    setError('');
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: product.name,
          categoryId: product.categoryId,
          price: product.price,
          description: product.description,
          prepTime: product.prepTime,
          tags: product.tags,
          allergens: product.allergens,
          isAvailable: product.isAvailable,
        }),
      });
      const data = await res.json();
      if (!res.ok) return setError(data.error || 'Erreur');
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch {
      setError('Erreur réseau');
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    setDeleting(true);
    try {
      await fetch(`/api/products/${id}`, { method: 'DELETE' });
      router.push('/manager/menu');
    } catch {
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-4 max-w-2xl">
        <div className="h-8 w-40 bg-sand-100 rounded animate-pulse" />
        <div className="h-64 bg-sand-100 rounded-2xl animate-pulse" />
      </div>
    );
  }

  if (notFound || !product) {
    return (
      <Card className="text-center py-14 max-w-2xl">
        <p className="font-display font-semibold text-sand-900">Plat introuvable</p>
        <Link href="/manager/menu" className="text-sm text-tchop-600 hover:underline mt-2 inline-block">
          ← Retour au menu
        </Link>
      </Card>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl">
      {/* En-tête */}
      <div className="flex items-center gap-3">
        <Link
          href="/manager/menu"
          className="p-2 rounded-xl hover:bg-sand-100 text-sand-600 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex-1 min-w-0">
          <h1 className="font-display font-bold text-2xl text-sand-900 truncate">{product.name}</h1>
          <p className="text-sm text-sand-500">{formatPrice(product.price)}</p>
        </div>
      </div>

      {/* Formulaire */}
      <Card className="space-y-4">
        <Input
          label="Nom du plat"
          value={product.name}
          onChange={(e) => update('name', e.target.value)}
        />
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-sand-700 mb-1.5">Catégorie</label>
            <select
              value={product.categoryId}
              onChange={(e) => update('categoryId', Number(e.target.value))}
              className="input"
            >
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
            value={product.price}
            onChange={(e) => update('price', Number(e.target.value))}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-sand-700 mb-1.5">Description</label>
          <textarea
            value={product.description ?? ''}
            onChange={(e) => update('description', e.target.value)}
            rows={3}
            className="input resize-none"
          />
        </div>
        <Input
          label="Temps de préparation (min)"
          type="number"
          min={0}
          value={product.prepTime ?? ''}
          onChange={(e) => update('prepTime', e.target.value === '' ? null : Number(e.target.value))}
        />

        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={product.isAvailable}
            onChange={(e) => update('isAvailable', e.target.checked)}
            className="w-4 h-4 rounded border-sand-300 text-tchop-600 focus:ring-tchop-500/30"
          />
          <span className="text-sm text-sand-700">Disponible à la commande</span>
        </label>
      </Card>

      {/* Tags */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Étiquettes</CardTitle>
        </CardHeader>
        <div className="flex flex-wrap gap-2">
          {TAGS.map((t) => {
            const active = product.tags.includes(t.code);
            return (
              <button
                key={t.code}
                onClick={() => update('tags', toggleIn(product.tags, t.code))}
                className={cn(
                  'px-3 py-1.5 rounded-full text-sm font-medium transition-colors',
                  active ? 'bg-tchop-600 text-white' : 'bg-sand-100 text-sand-600 hover:bg-sand-200'
                )}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </Card>

      {/* Allergènes */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Allergènes</CardTitle>
        </CardHeader>
        <div className="flex flex-wrap gap-2">
          {ALLERGENS.map((a) => {
            const active = product.allergens.includes(a.code);
            return (
              <button
                key={a.code}
                onClick={() => update('allergens', toggleIn(product.allergens, a.code))}
                className={cn(
                  'px-3 py-1.5 rounded-full text-sm font-medium transition-colors',
                  active ? 'bg-fire-500 text-white' : 'bg-sand-100 text-sand-600 hover:bg-sand-200'
                )}
              >
                {a.label}
              </button>
            );
          })}
        </div>
      </Card>

      {error && (
        <div className="flex items-start gap-2 text-sm text-fire-600 bg-fire-50 rounded-xl px-3 py-2.5">
          <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Barre d'actions */}
      <div className="flex items-center gap-3">
        <Button onClick={save} loading={saving} className="flex-1 sm:flex-none">
          {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
          {saved ? 'Enregistré' : 'Enregistrer'}
        </Button>
        <Button variant="ghost" onClick={() => setToDelete(true)} className="text-fire-600">
          <Trash2 className="w-4 h-4" />
          Supprimer
        </Button>
      </div>

      <Modal isOpen={toDelete} onClose={() => setToDelete(false)} title="Supprimer le plat" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-sand-700">
            Supprimer <span className="font-semibold text-sand-900">{product.name}</span> ? S'il a
            déjà été commandé, il sera désactivé pour préserver l'historique.
          </p>
          <div className="flex gap-3">
            <Button variant="secondary" className="flex-1" onClick={() => setToDelete(false)}>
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
