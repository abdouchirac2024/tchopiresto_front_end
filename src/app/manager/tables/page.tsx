'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Users,
  QrCode,
  Grid3X3,
  AlertTriangle,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { cn } from '@/lib/utils';

interface TableRow {
  id: number;
  number: number;
  label: string | null;
  seats: number;
  status: string;
  qrToken: string;
  isActive: boolean;
  orders?: { id: number; status: string; total: number }[];
}

const STATUS_META: Record<string, { label: string; className: string }> = {
  free: { label: 'Libre', className: 'bg-tchop-100 text-tchop-700' },
  occupied: { label: 'Occupée', className: 'bg-gold-100 text-gold-700' },
  billing: { label: 'Addition', className: 'bg-fire-100 text-fire-700' },
};

const EMPTY = { number: '', label: '', seats: '4' };

export default function TablesPage() {
  const [tables, setTables] = useState<TableRow[]>([]);
  const [loading, setLoading] = useState(true);

  const [editing, setEditing] = useState<TableRow | null>(null);
  const [isFormOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState({ ...EMPTY });
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [toDelete, setToDelete] = useState<TableRow | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [qrTable, setQrTable] = useState<TableRow | null>(null);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch('/api/tables');
      const data = await res.json();
      setTables(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const stats = useMemo(
    () => ({
      total: tables.length,
      seats: tables.reduce((s, t) => s + t.seats, 0),
      occupied: tables.filter((t) => t.status !== 'free').length,
    }),
    [tables]
  );

  function openCreate() {
    setEditing(null);
    const nextNum = tables.length ? Math.max(...tables.map((t) => t.number)) + 1 : 1;
    setForm({ ...EMPTY, number: String(nextNum) });
    setFormError('');
    setFormOpen(true);
  }

  function openEdit(t: TableRow) {
    setEditing(t);
    setForm({ number: String(t.number), label: t.label ?? '', seats: String(t.seats) });
    setFormError('');
    setFormOpen(true);
  }

  async function submitForm(e: React.FormEvent) {
    e.preventDefault();
    if (!form.number || Number(form.number) < 1) return setFormError('Numéro invalide');
    setSaving(true);
    setFormError('');
    try {
      const url = editing ? `/api/tables/${editing.id}` : '/api/tables';
      const res = await fetch(url, {
        method: editing ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          number: Number(form.number),
          label: form.label,
          seats: Number(form.seats) || 4,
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
      await fetch(`/api/tables/${toDelete.id}`, { method: 'DELETE' });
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
          <h1 className="font-display font-bold text-2xl text-sand-900">Tables</h1>
          <p className="text-sm text-sand-500 mt-0.5">Configurez les tables et leurs QR codes</p>
        </div>
        <Button onClick={openCreate} className="w-full sm:w-auto">
          <Plus className="w-4 h-4" />
          Nouvelle table
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {[
          { label: 'Tables', value: stats.total, icon: Grid3X3 },
          { label: 'Places', value: stats.seats, icon: Users },
          { label: 'Occupées', value: stats.occupied, icon: Grid3X3 },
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

      {/* Grille */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-36 rounded-2xl bg-sand-100 animate-pulse" />
          ))}
        </div>
      ) : tables.length === 0 ? (
        <Card className="text-center py-14">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-sand-100 text-sand-400 mb-4">
            <Grid3X3 className="w-7 h-7" />
          </div>
          <p className="font-display font-semibold text-sand-900">Aucune table</p>
          <p className="text-sm text-sand-500 mt-1">Ajoutez vos tables pour générer les QR codes.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {tables.map((t) => {
            const meta = STATUS_META[t.status] ?? STATUS_META.free;
            return (
              <Card key={t.id} className="flex flex-col" padding="sm">
                <div className="flex items-start justify-between">
                  <div className="w-12 h-12 rounded-xl bg-sand-900 text-white flex items-center justify-center font-display font-bold text-lg">
                    {t.number}
                  </div>
                  <span className={cn('badge', meta.className)}>{meta.label}</span>
                </div>
                <div className="mt-3 flex-1">
                  <p className="font-display font-semibold text-sand-900 text-sm truncate">
                    {t.label || `Table ${t.number}`}
                  </p>
                  <p className="inline-flex items-center gap-1 text-xs text-sand-500 mt-1">
                    <Users className="w-3.5 h-3.5" /> {t.seats} place{t.seats > 1 ? 's' : ''}
                  </p>
                </div>
                <div className="flex items-center gap-1 mt-3 pt-3 border-t border-sand-100">
                  <button
                    onClick={() => setQrTable(t)}
                    className="flex-1 inline-flex items-center justify-center gap-1 text-xs font-medium text-sand-600 hover:text-tchop-600 py-1.5 rounded-lg hover:bg-sand-100 transition-colors"
                  >
                    <QrCode className="w-4 h-4" /> QR
                  </button>
                  <button
                    onClick={() => openEdit(t)}
                    className="p-1.5 rounded-lg text-sand-500 hover:bg-tchop-50 hover:text-tchop-600 transition-colors"
                    title="Modifier"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setToDelete(t)}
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
        title={editing ? 'Modifier la table' : 'Nouvelle table'}
        size="sm"
      >
        <form onSubmit={submitForm} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Numéro"
              type="number"
              min={1}
              value={form.number}
              onChange={(e) => setForm((f) => ({ ...f, number: e.target.value }))}
              autoFocus
            />
            <Input
              label="Places"
              type="number"
              min={1}
              value={form.seats}
              onChange={(e) => setForm((f) => ({ ...f, seats: e.target.value }))}
            />
          </div>
          <Input
            label="Libellé (optionnel)"
            value={form.label}
            onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))}
            placeholder="ex. Terrasse, VIP..."
          />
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

      {/* Modal QR */}
      <Modal
        isOpen={!!qrTable}
        onClose={() => setQrTable(null)}
        title={qrTable ? `QR — Table ${qrTable.number}` : ''}
        size="sm"
      >
        {qrTable && (
          <div className="text-center space-y-4">
            <div className="inline-flex items-center justify-center w-40 h-40 rounded-2xl bg-sand-100 text-sand-400 mx-auto">
              <QrCode className="w-24 h-24" />
            </div>
            <div>
              <p className="text-sm text-sand-500">Lien du menu client</p>
              <p className="font-mono text-xs text-sand-800 bg-sand-100 rounded-lg px-3 py-2 mt-1 break-all">
                /table/{qrTable.id}
              </p>
            </div>
            <p className="text-xs text-sand-400">
              Générez le QR imprimable via le script{' '}
              <span className="font-mono">npm run generate:qrcodes</span>.
            </p>
          </div>
        )}
      </Modal>

      {/* Modal suppression */}
      <Modal isOpen={!!toDelete} onClose={() => setToDelete(null)} title="Supprimer la table" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-sand-700">
            Supprimer la <span className="font-semibold text-sand-900">table {toDelete?.number}</span> ?
            Si elle a un historique de commandes, elle sera désactivée.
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
