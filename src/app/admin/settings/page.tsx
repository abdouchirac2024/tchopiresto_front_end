'use client';

import { useEffect, useState } from 'react';
import { Save, Check, AlertTriangle, Store, Phone, Coins } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Reveal } from '@/components/ui/Reveal';

interface Restaurant {
  name: string;
  address: string | null;
  phone: string | null;
  email: string | null;
  currency: string;
  locale: string;
  taxRate: number;
  taxLabel: string;
}

const CURRENCIES = ['XAF', 'EUR', 'USD', 'XOF', 'NGN'];

export default function SettingsPage() {
  const [form, setForm] = useState<Restaurant | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then(setForm)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  function update<K extends keyof Restaurant>(key: K, value: Restaurant[K]) {
    setForm((f) => (f ? { ...f, [key]: value } : f));
    setSaved(false);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    if (!form.name.trim()) return setError('Le nom du restaurant est obligatoire');
    setSaving(true);
    setError('');
    try {
      const res = await fetch('/api/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) return setError(data.error || 'Erreur');
      setForm(data);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch {
      setError('Erreur réseau');
    } finally {
      setSaving(false);
    }
  }

  if (loading || !form) {
    return (
      <div className="space-y-4 max-w-2xl">
        <div className="h-8 w-48 bg-sand-100 rounded animate-pulse" />
        <div className="h-72 bg-sand-100 rounded-2xl animate-pulse" />
      </div>
    );
  }

  return (
    <form onSubmit={save} className="space-y-6 max-w-2xl">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-2xl text-sand-900">Paramètres</h1>
          <p className="text-sm text-sand-500 mt-0.5">Identité, contact et fiscalité du restaurant.</p>
        </div>
        <Button type="submit" loading={saving} className="hidden sm:inline-flex">
          {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
          {saved ? 'Enregistré' : 'Enregistrer'}
        </Button>
      </div>

      {/* Identité */}
      <Reveal from="up">
        <Card className="space-y-4">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Store className="w-4 h-4 text-tchop-600" /> Identité
            </CardTitle>
          </CardHeader>
          <Input label="Nom du restaurant" value={form.name} onChange={(e) => update('name', e.target.value)} />
          <Input label="Adresse" value={form.address ?? ''} onChange={(e) => update('address', e.target.value)} placeholder="Rue, quartier, ville" />
        </Card>
      </Reveal>

      {/* Contact */}
      <Reveal from="up" delay={80}>
        <Card className="space-y-4">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Phone className="w-4 h-4 text-tchop-600" /> Contact
            </CardTitle>
          </CardHeader>
          <div className="grid sm:grid-cols-2 gap-4">
            <Input label="Téléphone" value={form.phone ?? ''} onChange={(e) => update('phone', e.target.value)} placeholder="+237 6XX XXX XXX" />
            <Input label="Email" type="email" value={form.email ?? ''} onChange={(e) => update('email', e.target.value)} placeholder="contact@restaurant.cm" />
          </div>
        </Card>
      </Reveal>

      {/* Fiscalité & devise */}
      <Reveal from="up" delay={160}>
        <Card className="space-y-4">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Coins className="w-4 h-4 text-tchop-600" /> Devise &amp; taxes
            </CardTitle>
          </CardHeader>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-sand-700 mb-1.5">Devise</label>
              <select value={form.currency} onChange={(e) => update('currency', e.target.value)} className="input">
                {CURRENCIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <Input label="Locale" value={form.locale} onChange={(e) => update('locale', e.target.value)} placeholder="fr-CM" />
            <Input label="Libellé de taxe" value={form.taxLabel} onChange={(e) => update('taxLabel', e.target.value)} placeholder="TVA" />
            <Input
              label="Taux de taxe (%)"
              type="number"
              min={0}
              step="0.01"
              value={form.taxRate}
              onChange={(e) => update('taxRate', Number(e.target.value))}
            />
          </div>
        </Card>
      </Reveal>

      {error && (
        <div className="flex items-start gap-2 text-sm text-fire-600 bg-fire-50 rounded-xl px-4 py-3">
          <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Bouton mobile */}
      <Button type="submit" loading={saving} className="w-full sm:hidden">
        {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
        {saved ? 'Enregistré' : 'Enregistrer'}
      </Button>
    </form>
  );
}
