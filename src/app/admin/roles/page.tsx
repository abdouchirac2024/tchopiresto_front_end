'use client';

import { useEffect, useMemo, useState } from 'react';
import { Shield, Lock, Check, Save, Users, AlertTriangle } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';
import { cn } from '@/lib/utils';

interface Role {
  id: number;
  name: string;
  label: string;
  userCount: number;
  permissions: string[];
}

interface Permission {
  id: number;
  code: string;
  label: string;
}

const GROUP_LABELS: Record<string, string> = {
  menu: 'Menu',
  order: 'Commandes',
  kitchen: 'Cuisine',
  payment: 'Paiements',
  product: 'Produits',
  category: 'Catégories',
  table: 'Tables',
  user: 'Utilisateurs',
  stats: 'Statistiques',
  audit: 'Audit',
  settings: 'Paramètres',
  backup: 'Sauvegardes',
};

const ROLE_COLORS: Record<string, string> = {
  admin: 'bg-fire-100 text-fire-700',
  manager: 'bg-tchop-100 text-tchop-700',
  waiter: 'bg-gold-100 text-gold-700',
  cook: 'bg-sand-200 text-sand-700',
  cashier: 'bg-tchop-100 text-tchop-600',
  client: 'bg-sand-200 text-sand-600',
};

export default function RolesPage() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [draft, setDraft] = useState<Set<string>>(new Set());
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      fetch('/api/roles').then((r) => r.json()),
      fetch('/api/permissions').then((r) => r.json()),
    ])
      .then(([r, p]) => {
        setRoles(r);
        setPermissions(p);
        if (r.length) selectRole(r[0]);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const selected = roles.find((r) => r.id === selectedId) || null;
  const isAdmin = selected?.name === 'admin';

  function selectRole(role: Role) {
    setSelectedId(role.id);
    setDraft(new Set(role.permissions));
    setSaved(false);
    setError('');
  }

  function toggle(code: string) {
    if (isAdmin) return;
    setDraft((prev) => {
      const next = new Set(prev);
      next.has(code) ? next.delete(code) : next.add(code);
      return next;
    });
    setSaved(false);
  }

  const dirty = useMemo(() => {
    if (!selected) return false;
    if (draft.size !== selected.permissions.length) return true;
    return selected.permissions.some((c) => !draft.has(c));
  }, [draft, selected]);

  const grouped = useMemo(() => {
    const map = new Map<string, Permission[]>();
    for (const p of permissions) {
      const group = p.code.split('.')[0];
      if (!map.has(group)) map.set(group, []);
      map.get(group)!.push(p);
    }
    return [...map.entries()];
  }, [permissions]);

  async function save() {
    if (!selected || isAdmin) return;
    setSaving(true);
    setError('');
    try {
      const res = await fetch(`/api/roles/${selected.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ permissions: [...draft] }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Erreur');
        return;
      }
      setRoles((prev) =>
        prev.map((r) => (r.id === selected.id ? { ...r, permissions: [...draft] } : r))
      );
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch {
      setError('Erreur réseau');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-56 bg-sand-100 rounded animate-pulse" />
        <div className="h-96 bg-sand-100 rounded-2xl animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-bold text-2xl text-sand-900">Rôles &amp; Permissions</h1>
        <p className="text-sm text-sand-500 mt-0.5">Contrôlez précisément ce que chaque rôle peut faire.</p>
      </div>

      {/* Sélecteur de rôle */}
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
        {roles.map((r) => (
          <button
            key={r.id}
            onClick={() => selectRole(r)}
            className={cn(
              'shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-xl border transition-all',
              selectedId === r.id
                ? 'bg-sand-900 text-white border-sand-900 shadow-card'
                : 'bg-white border-sand-200 text-sand-600 hover:border-sand-300'
            )}
          >
            <Shield className="w-4 h-4" />
            <span className="font-medium text-sm whitespace-nowrap">{r.label}</span>
            <span
              className={cn(
                'text-xs px-1.5 py-0.5 rounded-full',
                selectedId === r.id ? 'bg-white/20' : 'bg-sand-100'
              )}
            >
              {r.permissions.length}
            </span>
          </button>
        ))}
      </div>

      {selected && (
        <Reveal from="up" key={selected.id}>
          <Card className="space-y-5">
            {/* En-tête rôle */}
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-3">
                <span className={cn('w-11 h-11 rounded-xl flex items-center justify-center', ROLE_COLORS[selected.name] ?? 'bg-sand-200 text-sand-700')}>
                  <Shield className="w-5 h-5" />
                </span>
                <div>
                  <p className="font-display font-semibold text-sand-900">{selected.label}</p>
                  <p className="text-xs text-sand-500 inline-flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" /> {selected.userCount} utilisateur(s) · {draft.size} permission(s)
                  </p>
                </div>
              </div>
              {!isAdmin && (
                <Button onClick={save} loading={saving} disabled={!dirty && !saved}>
                  {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                  {saved ? 'Enregistré' : 'Enregistrer'}
                </Button>
              )}
            </div>

            {isAdmin && (
              <div className="flex items-start gap-2 text-sm text-sand-600 bg-sand-100 rounded-xl px-4 py-3">
                <Lock className="w-4 h-4 mt-0.5 shrink-0" />
                <span>Le rôle Administrateur dispose de tous les droits en permanence et ne peut pas être restreint.</span>
              </div>
            )}

            {error && (
              <div className="flex items-start gap-2 text-sm text-fire-600 bg-fire-50 rounded-xl px-4 py-3">
                <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Permissions groupées */}
            <div className="grid sm:grid-cols-2 gap-x-8 gap-y-6">
              {grouped.map(([group, perms]) => (
                <div key={group}>
                  <p className="text-xs font-semibold text-sand-400 uppercase tracking-wider mb-2">
                    {GROUP_LABELS[group] ?? group}
                  </p>
                  <div className="space-y-1.5">
                    {perms.map((p) => {
                      const active = isAdmin || draft.has(p.code);
                      return (
                        <button
                          key={p.id}
                          onClick={() => toggle(p.code)}
                          disabled={isAdmin}
                          className={cn(
                            'w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left transition-colors',
                            active ? 'bg-tchop-50' : 'hover:bg-sand-50',
                            isAdmin && 'cursor-not-allowed'
                          )}
                        >
                          <span
                            className={cn(
                              'w-5 h-5 rounded-md flex items-center justify-center shrink-0 transition-colors',
                              active ? 'bg-tchop-600 text-white' : 'border border-sand-300'
                            )}
                          >
                            {active && <Check className="w-3.5 h-3.5" />}
                          </span>
                          <span className={cn('text-sm', active ? 'text-sand-900' : 'text-sand-600')}>
                            {p.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </Reveal>
      )}
    </div>
  );
}
