'use client';

import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Printer as PrinterIcon, ChefHat, Receipt, AlertTriangle } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { Reveal } from '@/components/ui/Reveal';
import { cn } from '@/lib/utils';

interface Printer {
  id: number;
  name: string;
  type: 'kitchen' | 'receipt';
  ip: string | null;
  port: number | null;
  isActive: boolean;
}

const EMPTY = { name: '', type: 'kitchen' as 'kitchen' | 'receipt', ip: '', port: '', isActive: true };

export default function PrintersPage() {
  const [printers, setPrinters] = useState<Printer[]>([]);
  const [loading, setLoading] = useState(true);

  const [editing, setEditing] = useState<Printer | null>(null);
  const [isFormOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState({ ...EMPTY });
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [toDelete, setToDelete] = useState<Printer | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch('/api/printers');
      const data = await res.json();
      setPrinters(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  function openCreate() {
    setEditing(null);
    setForm({ ...EMPTY });
    setFormError('');
    setFormOpen(true);
  }

  function openEdit(p: Printer) {
    setEditing(p);
    setForm({ name: p.name, type: p.type, ip: p.ip ?? '', port: p.port != null ? String(p.port) : '', isActive: p.isActive });
    setFormError('');
    setFormOpen(true);
  }

  async function submitForm(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return setFormError('Le nom est obligatoire');
    setSaving(true);
    setFormError('');
    try {
      const url = editing ? `/api/printers/${editing.id}` : '/api/printers';
      const res = await fetch(url, {
        method: editing ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          type: form.type,
          ip: form.ip || null,
          port: form.port || null,
          isActive: form.isActive,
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

  async function toggleActive(p: Printer) {
    setPrinters((prev) => prev.map((x) => (x.id === p.id ? { ...x, isActive: !x.isActive } : x)));
    try {
      await fetch(`/api/printers/${p.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !p.isActive }),
      });
    } catch {
      load();
    }
  }

  async function confirmDelete() {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await fetch(`/api/printers/${toDelete.id}`, { method: 'DELETE' });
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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-2xl text-sand-900">Imprimantes</h1>
          <p className="text-sm text-sand-500 mt-0.5">Tickets cuisine et reçus de caisse.</p>
        </div>
        <Button onClick={openCreate} className="w-full sm:w-auto">
          <Plus className="w-4 h-4" />
          Ajouter une imprimante
        </Button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[0, 1].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-sand-100 animate-pulse" />
          ))}
        </div>
      ) : printers.length === 0 ? (
        <Card className="text-center py-14">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-sand-100 text-sand-400 mb-4">
            <PrinterIcon className="w-7 h-7" />
          </div>
          <p className="font-display font-semibold text-sand-900">Aucune imprimante</p>
          <p className="text-sm text-sand-500 mt-1">Ajoutez vos imprimantes réseau cuisine et caisse.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {printers.map((p, i) => (
            <Reveal key={p.id} from="up" delay={(i % 2) * 80}>
              <Card className={cn('flex items-start gap-4', !p.isActive && 'opacity-60')}>
                <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center shrink-0', p.type === 'kitchen' ? 'bg-gold-100 text-gold-600' : 'bg-tchop-100 text-tchop-600')}>
                  {p.type === 'kitchen' ? <ChefHat className="w-6 h-6" /> : <Receipt className="w-6 h-6" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-display font-semibold text-sand-900 truncate">{p.name}</p>
                    <Badge variant={p.isActive ? 'green' : 'gray'}>{p.isActive ? 'Active' : 'Inactive'}</Badge>
                  </div>
                  <p className="text-xs text-sand-500 mt-0.5">
                    {p.type === 'kitchen' ? 'Cuisine' : 'Caisse / reçu'}
                    {p.ip && <span className="font-mono"> · {p.ip}{p.port ? `:${p.port}` : ''}</span>}
                  </p>
                  <div className="flex items-center gap-1 mt-2.5">
                    <button
                      onClick={() => toggleActive(p)}
                      className={cn('text-xs font-medium px-2.5 py-1 rounded-full transition-colors', p.isActive ? 'bg-tchop-100 text-tchop-700 hover:bg-tchop-200' : 'bg-sand-200 text-sand-600 hover:bg-sand-300')}
                    >
                      {p.isActive ? 'Désactiver' : 'Activer'}
                    </button>
                    <div className="flex-1" />
                    <button onClick={() => openEdit(p)} className="p-1.5 rounded-lg text-sand-500 hover:bg-tchop-50 hover:text-tchop-600 transition-colors" title="Modifier">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button onClick={() => setToDelete(p)} className="p-1.5 rounded-lg text-sand-500 hover:bg-fire-50 hover:text-fire-600 transition-colors" title="Supprimer">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </Card>
            </Reveal>
          ))}
        </div>
      )}

      {/* Modal création / édition */}
      <Modal isOpen={isFormOpen} onClose={() => setFormOpen(false)} title={editing ? "Modifier l'imprimante" : 'Nouvelle imprimante'}>
        <form onSubmit={submitForm} className="space-y-4">
          <Input label="Nom" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="ex. Imprimante Cuisine" autoFocus />
          <div>
            <label className="block text-sm font-medium text-sand-700 mb-1.5">Type</label>
            <select value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value as 'kitchen' | 'receipt' }))} className="input">
              <option value="kitchen">Cuisine (tickets)</option>
              <option value="receipt">Caisse (reçus)</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Adresse IP" value={form.ip} onChange={(e) => setForm((f) => ({ ...f, ip: e.target.value }))} placeholder="192.168.1.50" />
            <Input label="Port" type="number" value={form.port} onChange={(e) => setForm((f) => ({ ...f, port: e.target.value }))} placeholder="9100" />
          </div>
          <label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" checked={form.isActive} onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))} className="w-4 h-4 rounded border-sand-300 text-tchop-600 focus:ring-tchop-500/30" />
            <span className="text-sm text-sand-700">Imprimante active</span>
          </label>
          {formError && (
            <div className="flex items-start gap-2 text-sm text-fire-600 bg-fire-50 rounded-xl px-3 py-2.5">
              <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{formError}</span>
            </div>
          )}
          <div className="flex gap-3 pt-1">
            <Button type="button" variant="secondary" className="flex-1" onClick={() => setFormOpen(false)}>Annuler</Button>
            <Button type="submit" className="flex-1" loading={saving}>{editing ? 'Enregistrer' : 'Ajouter'}</Button>
          </div>
        </form>
      </Modal>

      {/* Modal suppression */}
      <Modal isOpen={!!toDelete} onClose={() => setToDelete(null)} title="Supprimer l'imprimante" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-sand-700">
            Supprimer <span className="font-semibold text-sand-900">{toDelete?.name}</span> ?
          </p>
          <div className="flex gap-3">
            <Button variant="secondary" className="flex-1" onClick={() => setToDelete(null)}>Annuler</Button>
            <Button variant="danger" className="flex-1" loading={deleting} onClick={confirmDelete}>Supprimer</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
