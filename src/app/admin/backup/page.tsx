'use client';

import { useEffect, useState } from 'react';
import { HardDrive, Download, Trash2, DatabaseBackup, ShieldCheck, AlertTriangle, Check } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Reveal } from '@/components/ui/Reveal';
import { formatDateTime } from '@/lib/utils';

interface Backup {
  name: string;
  size: number;
  createdAt: string;
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} Ko`;
  return `${(bytes / 1024 / 1024).toFixed(1)} Mo`;
}

export default function BackupPage() {
  const [backups, setBackups] = useState<Backup[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [justCreated, setJustCreated] = useState(false);
  const [toDelete, setToDelete] = useState<Backup | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/backup');
      const data = await res.json();
      setBackups(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function createBackup() {
    setCreating(true);
    try {
      const res = await fetch('/api/admin/backup', { method: 'POST' });
      if (res.ok) {
        setJustCreated(true);
        setTimeout(() => setJustCreated(false), 2500);
        await load();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setCreating(false);
    }
  }

  async function confirmDelete() {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await fetch(`/api/admin/backup/${encodeURIComponent(toDelete.name)}`, { method: 'DELETE' });
      setToDelete(null);
      await load();
    } catch (err) {
      console.error(err);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-2xl text-sand-900">Sauvegardes</h1>
          <p className="text-sm text-sand-500 mt-0.5">Protégez vos données : sauvegardez la base régulièrement.</p>
        </div>
        <Button onClick={createBackup} loading={creating} className="w-full sm:w-auto">
          {justCreated ? <Check className="w-4 h-4" /> : <DatabaseBackup className="w-4 h-4" />}
          {justCreated ? 'Sauvegardé' : 'Nouvelle sauvegarde'}
        </Button>
      </div>

      {/* Bandeau info */}
      <Reveal from="up">
        <div className="flex items-start gap-3 bg-tchop-50 border border-tchop-100 rounded-2xl px-4 py-3.5">
          <ShieldCheck className="w-5 h-5 text-tchop-600 mt-0.5 shrink-0" />
          <p className="text-sm text-sand-700">
            Chaque sauvegarde est une copie complète de la base SQLite. Téléchargez-la et conservez-la
            en lieu sûr. Pour restaurer, remplacez le fichier{' '}
            <span className="font-mono text-sand-900">database/restaurant.db</span> puis redémarrez le serveur.
          </p>
        </div>
      </Reveal>

      {/* Liste */}
      {loading ? (
        <div className="space-y-2.5">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-16 rounded-2xl bg-sand-100 animate-pulse" />
          ))}
        </div>
      ) : backups.length === 0 ? (
        <Card className="text-center py-16">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-sand-100 text-sand-400 mb-4">
            <HardDrive className="w-7 h-7" />
          </div>
          <p className="font-display font-semibold text-sand-900">Aucune sauvegarde</p>
          <p className="text-sm text-sand-500 mt-1">Créez votre première sauvegarde en un clic.</p>
          <Button onClick={createBackup} loading={creating} variant="secondary" className="mt-4">
            <DatabaseBackup className="w-4 h-4" />
            Nouvelle sauvegarde
          </Button>
        </Card>
      ) : (
        <div className="space-y-2.5">
          {backups.map((b, i) => (
            <Reveal key={b.name} from="up" delay={Math.min(i, 6) * 60}>
              <Card className="flex items-center gap-3 sm:gap-4" padding="sm">
                <div className="w-11 h-11 shrink-0 rounded-xl bg-sand-100 text-sand-600 flex items-center justify-center">
                  <HardDrive className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-display font-semibold text-sand-900 text-sm truncate font-mono">{b.name}</p>
                  <p className="text-xs text-sand-500 mt-0.5">
                    {formatDateTime(b.createdAt)} · {formatSize(b.size)}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <a
                    href={`/api/admin/backup/${encodeURIComponent(b.name)}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-tchop-600 hover:bg-tchop-50 transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    <span className="hidden sm:inline">Télécharger</span>
                  </a>
                  <button
                    onClick={() => setToDelete(b)}
                    className="p-2 rounded-lg text-sand-500 hover:bg-fire-50 hover:text-fire-600 transition-colors"
                    title="Supprimer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </Card>
            </Reveal>
          ))}
        </div>
      )}

      {/* Modal suppression */}
      <Modal isOpen={!!toDelete} onClose={() => setToDelete(null)} title="Supprimer la sauvegarde" size="sm">
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 shrink-0 rounded-xl bg-fire-100 text-fire-600 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <p className="text-sm text-sand-700">
              Supprimer définitivement <span className="font-semibold text-sand-900 font-mono">{toDelete?.name}</span> ?
            </p>
          </div>
          <div className="flex gap-3">
            <Button variant="secondary" className="flex-1" onClick={() => setToDelete(null)}>Annuler</Button>
            <Button variant="danger" className="flex-1" loading={deleting} onClick={confirmDelete}>Supprimer</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
