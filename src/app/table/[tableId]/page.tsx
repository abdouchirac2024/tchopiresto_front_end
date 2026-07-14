'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Search, ShoppingCart, Bell } from 'lucide-react';
import { useCartStore } from '@/stores/cart-store';
import { formatPrice } from '@/lib/utils';
import type { Category, Product } from '@/types';

// ── Components inline pour la démo ────────────────

function CategoryTab({ cat, active, onClick }: { cat: Category; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap ${
        active
          ? 'bg-tchop-600 text-white shadow-card'
          : 'bg-white text-sand-600 border border-sand-200 hover:border-tchop-300'
      }`}
    >
      {cat.icon && <span className="mr-1">{cat.icon}</span>}
      {cat.name}
    </button>
  );
}

function ProductCard({ product, onAdd }: { product: Product; onAdd: () => void }) {
  return (
    <div className="card flex gap-3 p-3">
      {/* Photo placeholder */}
      <div className="w-20 h-20 rounded-xl bg-sand-100 shrink-0 flex items-center justify-center text-2xl">
        {product.image ? (
          <img src={product.image} alt={product.name} className="w-full h-full object-cover rounded-xl" />
        ) : (
          '🍽️'
        )}
      </div>

      <div className="flex-1 min-w-0">
        <h3 className="font-display font-semibold text-sand-900 text-sm truncate">{product.name}</h3>
        {product.description && (
          <p className="text-xs text-sand-500 mt-0.5 line-clamp-2">{product.description}</p>
        )}
        <div className="flex items-center justify-between mt-2">
          <span className="font-display font-bold text-tchop-600 text-sm">
            {formatPrice(product.price)}
          </span>
          <button
            onClick={onAdd}
            disabled={!product.isAvailable}
            className="px-3 py-1 rounded-lg bg-tchop-600 text-white text-xs font-medium hover:bg-tchop-700 transition-colors disabled:opacity-40"
          >
            {product.isAvailable ? '+ Ajouter' : 'Indisponible'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Page principale ─────────────────────────────

export default function ClientMenuPage() {
  const params = useParams();
  const router = useRouter();
  const tableId = Number(params.tableId);

  const { items, addItem, getItemCount, getTotal, setTable } = useCartStore();
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [activeCategory, setActiveCategory] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setTable(tableId);
    loadMenu();
  }, [tableId]);

  async function loadMenu() {
    try {
      const res = await fetch('/api/menu');
      const data = await res.json();
      setCategories(data.categories || []);
      setProducts(data.products || []);
      if (data.categories?.length > 0) {
        setActiveCategory(data.categories[0].id);
      }
    } catch (err) {
      console.error('Erreur chargement menu:', err);
    } finally {
      setLoading(false);
    }
  }

  const filteredProducts = products.filter((p) => {
    const matchCat = activeCategory ? p.category?.id === activeCategory : true;
    const matchSearch = search
      ? p.name.toLowerCase().includes(search.toLowerCase())
      : true;
    return matchCat && matchSearch && p.isAvailable;
  });

  const itemCount = getItemCount();
  const total = getTotal();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full bg-tchop-100 flex items-center justify-center mx-auto mb-3 animate-pulse">
            <UtensilsCrossed className="w-6 h-6 text-tchop-600" />
          </div>
          <p className="text-sm text-sand-500">Chargement du menu...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 pt-4">
      {/* Table info */}
      <div className="mb-4">
        <h1 className="font-display text-xl font-bold text-sand-900">
          Table {tableId}
        </h1>
        <p className="text-sm text-sand-500">Bienvenue ! Choisissez vos plats ci-dessous.</p>
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-sand-400" />
        <input
          type="text"
          placeholder="Rechercher un plat..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input pl-10"
        />
      </div>

      {/* Categories tabs */}
      <div className="flex gap-2 overflow-x-auto pb-3 mb-4 scrollbar-hide">
        {categories.map((cat) => (
          <CategoryTab
            key={cat.id}
            cat={cat}
            active={activeCategory === cat.id}
            onClick={() => setActiveCategory(cat.id)}
          />
        ))}
      </div>

      {/* Products */}
      <div className="flex flex-col gap-3 mb-6">
        {filteredProducts.length === 0 ? (
          <div className="text-center py-12 text-sand-400">
            <p>Aucun plat trouvé</p>
          </div>
        ) : (
          filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAdd={() => addItem(product)}
            />
          ))
        )}
      </div>

      {/* Call waiter button */}
      <button className="fixed bottom-24 left-4 p-3 rounded-full bg-gold-600 text-white shadow-float hover:bg-gold-700 transition-colors z-30">
        <Bell className="w-5 h-5" />
      </button>

      {/* Cart floating bar */}
      {itemCount > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-40 p-4 bg-white/90 backdrop-blur-md border-t border-sand-100">
          <button
            onClick={() => router.push(`/table/${tableId}/cart`)}
            className="w-full max-w-lg mx-auto flex items-center justify-between bg-tchop-600 text-white px-5 py-3.5 rounded-2xl shadow-float hover:bg-tchop-700 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="bg-white/20 rounded-lg px-2.5 py-0.5 text-sm font-bold">
                {itemCount}
              </div>
              <span className="font-medium">Voir le panier</span>
            </div>
            <span className="font-display font-bold">{formatPrice(total)}</span>
          </button>
        </div>
      )}
    </div>
  );
}

// Import manquant en haut (utilisé dans le loading)
import { UtensilsCrossed } from 'lucide-react';
