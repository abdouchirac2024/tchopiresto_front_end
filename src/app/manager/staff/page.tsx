'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Users,
  Search,
  AlertTriangle,
  ShieldCheck,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { cn, formatDateTime } from '@/lib/utils';

interface Role {
  id: number;
  name: string;
  label: string;
}

interface StaffUser {
  id: number;
  name: string;
  username: string;
  pin: string | null;
  isActive: boolean;
  lastLoginAt: string | null;
  role: Role;
}

const ROLE_COLORS: Record<string, string> = {
  admin: 'bg-fire-100 text-fire-700',
  manager: 'bg-tchop-100 text-tchop-700',
  waiter: 'bg-gold-100 text-gold-700',
  cook: 'bg-sand-200 text-sand-700',
  cashier: 'bg-tchop-100 text-tchop-600',
  client: 'bg-sand-200 text-sand-600',
};

const EMPTY = { name: '', username: '', password: '', roleId: '', pin: '', isActive: true };

export default function StaffPage() {
  const [users, setUsers] = useState<StaffUser[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const [editing, setEditing] = useState<StaffUser | null>(null);
  const [isFormOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState({ ...EMPTY });
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [toDelete, setToDelete] = useState<StaffUser | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const [uRes, rRes] = await Promise.all([fetch('/api/admin/users'), fetch('/api/roles')]);
      setUsers(await uRes.json());
      setRoles(await rRes.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) => u.name.toLowerCase().includes(q) || u.username.includes(q)
    );
  }, [users, search]);

  const stats = useMemo(
    () => ({
      total: users.length,
      active: users.filter((u) => u.isActive).length,
    }),
    [users]
  );

  function openCreate() {
    setEditing(null);
    setForm({ ...EMPTY, roleId: roles.find((r) => r.name === 'waiter')?.id.toString() ?? roles[0]?.id.toString() ?? '' });
    setFormError('');
    setFormOpen(true);
  }

  function openEdit(u: StaffUser) {
    setEditing(u);
    setForm({
      name: u.name,
      username: u.username,
      password: '',
      roleId: String(u.role.id),
      pin: u.pin ?? '',
      isActive: u.isActive,
    });
    setFormError('');
    setFormOpen(true);
  }

  async function submitForm(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return setFormError('Le nom est obligatoire');
    if (!form.username.trim()) return setFormError("L'identifiant est obligatoire");
    if (!form.roleId) return setFormError('Choisissez un rôle');
    if (!editing && !form.password) return setFormError('Le mot de passe est obligatoire');

    setSaving(true);
    setFormError('');
    try {
      const url = editing ? `/api/admin/users/${editing.id}` : '/api/admin/users';
      const payload: Record<string, unknown> = {
        name: form.name,
        username: form.username,
        roleId: Number(form.roleId),
        pin: form.pin,
        isActive: form.isActive,
      };
      if (form.password) payload.password = form.password;

      const res = await fetch(url, {
        method: editing ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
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

  async function toggleActive(u: StaffUser) {
    setUsers((prev) => prev.map((x) => (x.id === u.id ? { ...x, isActive: !x.isActive } : x)));
    try {
      await fetch(`/api/admin/users/${u.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !u.isActive }),
      });
    } catch {
      load();
    }
  }

  async function confirmDelete() {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await fetch(`/api/admin/users/${toDelete.id}`, { method: 'DELETE' });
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
          <h1 className="font-display font-bold text-2xl text-sand-900">Personnel</h1>
          <p className="text-sm text-sand-500 mt-0.5">Gérez les comptes et les accès de l'équipe</p>
        </div>
        <Button onClick={openCreate} className="w-full sm:w-auto">
          <Plus className="w-4 h-4" />
          Nouveau membre
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 max-w-sm">
        {[
          { label: 'Membres', value: stats.total, icon: Users },
          { label: 'Actifs', value: stats.active, icon: ShieldCheck },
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

      {/* Recherche */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-sand-400" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher un membre..."
          className="pl-9"
        />
      </div>

      {/* Liste */}
      {loading ? (
        <div className="space-y-2.5">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-[68px] rounded-2xl bg-sand-100 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Card className="text-center py-14">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-sand-100 text-sand-400 mb-4">
            <Users className="w-7 h-7" />
          </div>
          <p className="font-display font-semibold text-sand-900">Aucun membre</p>
          <p className="text-sm text-sand-500 mt-1">Ajoutez les comptes de votre équipe.</p>
        </Card>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((u) => (
            <Card
              key={u.id}
              className={cn('flex items-center gap-3 sm:gap-4', !u.isActive && 'opacity-60')}
              padding="sm"
            >
              <div className="w-11 h-11 shrink-0 rounded-full bg-tchop-600 text-white flex items-center justify-center font-display font-bold">
                {u.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-display font-semibold text-sand-900 truncate">{u.name}</p>
                  <span className={cn('badge', ROLE_COLORS[u.role.name] ?? 'bg-sand-200 text-sand-700')}>
                    {u.role.label}
                  </span>
                  {!u.isActive && <Badge variant="gray">Désactivé</Badge>}
                </div>
                <p className="text-xs text-sand-500 mt-0.5 truncate">
                  <span className="font-mono">@{u.username}</span>
                  {u.lastLoginAt && (
                    <>
                      <span className="mx-1.5">·</span>
                      Vu le {formatDateTime(u.lastLoginAt)}
                    </>
                  )}
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => toggleActive(u)}
                  className={cn(
                    'text-xs font-medium px-2.5 py-1 rounded-full transition-colors hidden sm:inline-block',
                    u.isActive
                      ? 'bg-tchop-100 text-tchop-700 hover:bg-tchop-200'
                      : 'bg-sand-200 text-sand-600 hover:bg-sand-300'
                  )}
                >
                  {u.isActive ? 'Actif' : 'Inactif'}
                </button>
                <button
                  onClick={() => openEdit(u)}
                  className="p-2 rounded-lg text-sand-500 hover:bg-tchop-50 hover:text-tchop-600 transition-colors"
                  title="Modifier"
                >
                  <Pencil className="w-[18px] h-[18px]" />
                </button>
                <button
                  onClick={() => setToDelete(u)}
                  className="p-2 rounded-lg text-sand-500 hover:bg-fire-50 hover:text-fire-600 transition-colors"
                  title="Supprimer"
                >
                  <Trash2 className="w-[18px] h-[18px]" />
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Modal création / édition */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Modifier le membre' : 'Nouveau membre'}
      >
        <form onSubmit={submitForm} className="space-y-4">
          <Input
            label="Nom complet"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            placeholder="ex. Marie Nguema"
            autoFocus
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Identifiant"
              value={form.username}
              onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
              placeholder="marie"
            />
            <div>
              <label className="block text-sm font-medium text-sand-700 mb-1.5">Rôle</label>
              <select
                value={form.roleId}
                onChange={(e) => setForm((f) => ({ ...f, roleId: e.target.value }))}
                className="input"
              >
                <option value="">— Choisir —</option>
                {roles
                  .filter((r) => r.name !== 'client')
                  .map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.label}
                    </option>
                  ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label={editing ? 'Nouveau mot de passe' : 'Mot de passe'}
              type="password"
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              placeholder={editing ? 'Laisser vide = inchangé' : '••••'}
            />
            <Input
              label="PIN rapide (optionnel)"
              value={form.pin}
              onChange={(e) => setForm((f) => ({ ...f, pin: e.target.value }))}
              placeholder="1234"
              maxLength={6}
            />
          </div>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
              className="w-4 h-4 rounded border-sand-300 text-tchop-600 focus:ring-tchop-500/30"
            />
            <span className="text-sm text-sand-700">Compte actif (autorisé à se connecter)</span>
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
      <Modal isOpen={!!toDelete} onClose={() => setToDelete(null)} title="Supprimer le membre" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-sand-700">
            Supprimer <span className="font-semibold text-sand-900">{toDelete?.name}</span> ? Si ce
            membre a un historique (commandes, paiements), il sera désactivé.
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
