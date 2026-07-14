'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { UtensilsCrossed, LogIn, Eye, EyeOff, ArrowLeft, Check, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Reveal } from '@/components/ui/Reveal';
import { useAuthStore } from '@/stores/auth-store';

const ROLE_REDIRECTS: Record<string, string> = {
  admin: '/admin',
  manager: '/manager',
  waiter: '/waiter',
  cook: '/kitchen',
  cashier: '/cashier',
};

const DEMO_ACCOUNTS = [
  { username: 'admin', label: 'Admin' },
  { username: 'jean', label: 'Serveur' },
  { username: 'marie', label: 'Cuisine' },
  { username: 'paul', label: 'Caisse' },
];

const SIDE_IMG =
  'https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=1400&q=80';

const HIGHLIGHTS = [
  'Commande par QR code en salle',
  'Cuisine & caisse en temps réel',
  'Fonctionne sur votre réseau local',
];

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuthStore();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Identifiants incorrects');
        return;
      }
      login(data.user, data.token);
      router.push(ROLE_REDIRECTS[data.user.role.name] || '/');
    } catch {
      setError('Erreur réseau — le serveur est-il démarré ?');
    } finally {
      setLoading(false);
    }
  }

  function fillDemo(user: string) {
    setUsername(user);
    setPassword('tchop2026');
    setError('');
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-white">
      {/* ─── Colonne formulaire ─── */}
      <div className="flex flex-col justify-center px-5 sm:px-10 lg:px-16 py-10 relative">
        <Link
          href="/"
          className="absolute top-6 left-5 sm:left-10 inline-flex items-center gap-1.5 text-sm text-sand-500 hover:text-sand-900 transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
          Accueil
        </Link>

        <div className="w-full max-w-sm mx-auto">
          <Reveal from="up">
            <div className="flex items-center gap-2.5 mb-8">
              <div className="w-11 h-11 rounded-2xl bg-tchop-600 text-white flex items-center justify-center shadow-card">
                <UtensilsCrossed className="w-6 h-6" />
              </div>
              <span className="font-display font-bold text-xl tracking-tight">
                Tchopi<span className="text-tchop-600">Resto</span>
              </span>
            </div>
          </Reveal>

          <Reveal from="up" delay={80}>
            <h1 className="font-display font-bold text-3xl tracking-tight text-sand-900">
              Bon retour 👋
            </h1>
            <p className="mt-2 text-sand-500">Connectez-vous à votre espace de travail.</p>
          </Reveal>

          <Reveal from="up" delay={160}>
            <form onSubmit={handleLogin} className="mt-8 space-y-4">
              <Input
                id="username"
                label="Nom d'utilisateur"
                placeholder="admin"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoFocus
                autoComplete="username"
              />

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-sand-700 mb-1.5">
                  Mot de passe
                </label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    className="pr-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-sand-400 hover:text-sand-700 hover:bg-sand-100 transition-colors"
                    tabIndex={-1}
                    aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <p className="text-sm text-fire-600 bg-fire-50 px-3 py-2 rounded-lg animate-slide-down">
                  {error}
                </p>
              )}

              <Button type="submit" className="w-full group" loading={loading}>
                <LogIn className="w-4 h-4" />
                Se connecter
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </form>
          </Reveal>

          <Reveal from="up" delay={240}>
            <div className="mt-6 p-3.5 bg-sand-50 rounded-xl border border-sand-200">
              <p className="text-xs text-sand-500 font-medium mb-2">
                Comptes de démo (clic pour remplir) · mdp{' '}
                <code className="bg-sand-200 text-sand-700 px-1 rounded">tchop2026</code>
              </p>
              <div className="flex flex-wrap gap-1.5">
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.username}
                    type="button"
                    onClick={() => fillDemo(acc.username)}
                    className="text-xs font-medium bg-white border border-sand-200 text-sand-700 rounded-lg px-2.5 py-1 hover:border-tchop-300 hover:text-tchop-600 transition-colors"
                  >
                    {acc.label}
                    <span className="text-sand-400 ml-1">@{acc.username}</span>
                  </button>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </div>

      {/* ─── Colonne image (desktop) ─── */}
      <div className="hidden lg:block relative overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={SIDE_IMG} alt="Ambiance restaurant" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-tr from-sand-900/90 via-sand-900/70 to-tchop-900/50" />

        {/* Décor animé */}
        <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-tchop-500/20 blur-3xl animate-blob" />

        <div className="relative h-full flex flex-col justify-between p-12 xl:p-16 text-white">
          <div />

          <div className="max-w-md">
            <Reveal from="right">
              <h2 className="font-display font-bold text-4xl xl:text-5xl leading-tight tracking-tight">
                Servez plus vite,
                <br />
                gérez mieux.
              </h2>
            </Reveal>
            <Reveal from="right" delay={120}>
              <p className="mt-5 text-lg text-sand-200">
                Une plateforme unique qui relie la salle, la cuisine et la caisse — en temps réel.
              </p>
            </Reveal>
            <ul className="mt-8 space-y-3">
              {HIGHLIGHTS.map((h, i) => (
                <Reveal key={h} from="right" delay={200 + i * 90}>
                  <li className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-white/15 backdrop-blur flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-sand-100">{h}</span>
                  </li>
                </Reveal>
              ))}
            </ul>
          </div>

          {/* Carte flottante */}
          <Reveal from="up" delay={320}>
            <div className="inline-flex items-center gap-3 bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl px-5 py-3 animate-float">
              <div className="w-9 h-9 rounded-xl bg-tchop-600 flex items-center justify-center">
                <UtensilsCrossed className="w-5 h-5" />
              </div>
              <div>
                <p className="font-display font-bold leading-none">100 % local</p>
                <p className="text-xs text-sand-300 mt-0.5">Fonctionne sans Internet</p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
