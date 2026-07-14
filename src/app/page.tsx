'use client';

import Link from 'next/link';
import {
  UtensilsCrossed,
  ChefHat,
  ConciergeBell,
  CreditCard,
  BarChart3,
  Shield,
  LogIn,
  QrCode,
  Wifi,
  Users,
  ArrowRight,
  Check,
  Star,
  TrendingUp,
} from 'lucide-react';
import { Navbar } from '@/components/landing/Navbar';
import { Reveal } from '@/components/ui/Reveal';

// ─── Images professionnelles (Unsplash) ───
const IMG = {
  hero: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1400&q=80',
  mobile: 'https://images.unsplash.com/photo-1526367790999-0150786686a2?auto=format&fit=crop&w=1200&q=80',
  chef: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=1200&q=80',
  pos: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1200&q=80',
  cta: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=1600&q=80',
};

const FEATURES = [
  { icon: QrCode, title: 'Commande par QR Code', desc: 'Le client scanne, consulte le menu et commande depuis sa table — sans application à installer.' },
  { icon: ChefHat, title: 'Écran cuisine temps réel', desc: 'Les commandes arrivent instantanément en cuisine, avec suivi de préparation en direct.' },
  { icon: CreditCard, title: 'Caisse & encaissement', desc: 'Espèces, Mobile Money, carte. Calcul du rendu, factures et clôture de caisse en un clic.' },
  { icon: BarChart3, title: 'Statistiques & pilotage', desc: "Chiffre d'affaires, plats populaires, panier moyen. Décidez avec des données claires." },
  { icon: Wifi, title: 'Réseau local, sans coupure', desc: 'Fonctionne sur votre Wi-Fi local. Rapide, disponible, vos données restent chez vous.' },
  { icon: Users, title: 'Multi-rôles & permissions', desc: 'Serveur, cuisine, caisse, gérant, admin. Chacun son espace, ses droits, ses actions.' },
];

const SHOWCASE = [
  {
    tag: 'Pour vos clients',
    title: 'Commander n’a jamais été aussi simple',
    desc: 'Un QR code sur chaque table. Le client parcourt le menu illustré, personnalise ses plats et envoie sa commande en quelques secondes.',
    points: ['Menu digital toujours à jour', 'Commande depuis le téléphone', 'Zéro attente, zéro erreur'],
    img: IMG.mobile,
    reverse: false,
  },
  {
    tag: 'Pour votre cuisine',
    title: 'La cuisine reçoit tout, en temps réel',
    desc: 'Chaque commande s’affiche instantanément sur l’écran cuisine. Le suivi de préparation coordonne la salle et le passe-plat sans friction.',
    points: ['Tickets en direct', 'Statut de chaque plat', 'Priorisation automatique'],
    img: IMG.chef,
    reverse: true,
  },
  {
    tag: 'Pour votre gestion',
    title: 'Encaissez et pilotez sereinement',
    desc: 'Caisse complète, factures propres, et un tableau de bord qui transforme vos ventes en décisions : plats stars, heures de pointe, panier moyen.',
    points: ['Paiements multi-moyens', 'Statistiques claires', 'Clôture de caisse en 1 clic'],
    img: IMG.pos,
    reverse: false,
  },
];

const SPACES = [
  { href: '/table/1', label: 'Client', icon: UtensilsCrossed, desc: 'Menu & commande' },
  { href: '/waiter', label: 'Serveur', icon: ConciergeBell, desc: 'Commandes & tables' },
  { href: '/kitchen', label: 'Cuisine', icon: ChefHat, desc: 'Préparation' },
  { href: '/cashier', label: 'Caisse', icon: CreditCard, desc: 'Encaissement' },
  { href: '/manager', label: 'Gérant', icon: BarChart3, desc: 'Menu & statistiques' },
  { href: '/admin', label: 'Admin', icon: Shield, desc: 'Configuration' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-sand-900 overflow-x-hidden antialiased">
      <Navbar />

      {/* ═══ HERO ═══ */}
      <section className="relative pt-28 lg:pt-36">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute -top-32 -right-32 w-[32rem] h-[32rem] rounded-full bg-tchop-200/50 blur-3xl animate-blob" />
          <div className="absolute top-40 -left-32 w-96 h-96 rounded-full bg-gold-200/40 blur-3xl animate-blob [animation-delay:3s]" />
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-20 lg:pb-28 grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div className="text-center lg:text-left">
            <Reveal from="up">
              <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-sand-50 border border-sand-200 text-sm font-medium text-sand-600">
                <span className="w-2 h-2 rounded-full bg-tchop-500 animate-pulse" />
                La plateforme tout-en-un pour votre restaurant
              </span>
            </Reveal>
            <Reveal from="up" delay={80}>
              <h1 className="mt-6 font-display font-bold text-4xl sm:text-5xl lg:text-6xl leading-[1.05] tracking-tight text-sand-900">
                Servez plus vite,{' '}
                <span className="text-tchop-600">gérez mieux.</span>
              </h1>
            </Reveal>
            <Reveal from="up" delay={160}>
              <p className="mt-5 text-lg text-sand-500 max-w-xl mx-auto lg:mx-0">
                De la commande par QR code à l’encaissement, TchopiResto relie la salle,
                la cuisine et la caisse dans une seule interface — élégante et rapide.
              </p>
            </Reveal>
            <Reveal from="up" delay={240}>
              <div className="mt-8 flex flex-col sm:flex-row items-center gap-3 justify-center lg:justify-start">
                <Link
                  href="/login"
                  className="group w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-tchop-600 text-white font-semibold hover:bg-tchop-700 transition-all shadow-float hover:shadow-card-lg hover:-translate-y-0.5"
                >
                  Commencer maintenant
                  <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                </Link>
                <a
                  href="#showcase"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white border border-sand-200 text-sand-700 font-semibold hover:bg-sand-50 hover:border-sand-300 transition-all"
                >
                  Voir l’aperçu
                </a>
              </div>
            </Reveal>
            <Reveal from="up" delay={320}>
              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 justify-center lg:justify-start text-sm text-sand-500">
                <span className="inline-flex items-center gap-1.5"><Check className="w-4 h-4 text-tchop-600" /> Sans abonnement cloud</span>
                <span className="inline-flex items-center gap-1.5"><Check className="w-4 h-4 text-tchop-600" /> Prêt en minutes</span>
                <span className="inline-flex items-center gap-1.5"><Check className="w-4 h-4 text-tchop-600" /> Fonctionne en local</span>
              </div>
            </Reveal>
          </div>

          {/* Visuel : photo pro + cartes flottantes animées */}
          <Reveal from="left" delay={200}>
            <div className="relative mx-auto w-full max-w-lg">
              <div className="relative rounded-3xl overflow-hidden shadow-float ring-1 ring-sand-900/5 aspect-[4/5]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={IMG.hero} alt="Salle de restaurant élégante" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-sand-900/40 to-transparent" />
              </div>

              {/* Carte commande (flottante) */}
              <div className="absolute -bottom-5 -left-3 sm:-left-6 w-56 bg-white/90 backdrop-blur rounded-2xl shadow-float border border-white/60 p-4 animate-float">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-sand-500">Table 3</span>
                  <span className="badge bg-gold-100 text-gold-700">En cuisine</span>
                </div>
                <div className="space-y-1.5">
                  {[['Poulet rôti', '2'], ['Salade César', '1']].map(([n, q]) => (
                    <div key={n} className="flex items-center justify-between text-sm">
                      <span className="text-sand-700 truncate">{n}</span>
                      <span className="text-sand-400">×{q}</span>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between mt-2 pt-2 border-t border-sand-100">
                  <span className="text-xs text-sand-500">Total</span>
                  <span className="font-display font-bold text-sm text-sand-900">14 500 FCFA</span>
                </div>
              </div>

              {/* Carte stat (flottante) */}
              <div className="absolute -top-5 -right-3 sm:-right-6 bg-white/90 backdrop-blur rounded-2xl shadow-float border border-white/60 px-4 py-3 flex items-center gap-3 animate-float-slow">
                <div className="w-9 h-9 rounded-xl bg-tchop-100 text-tchop-600 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-display font-bold text-sand-900 leading-none">+32 %</p>
                  <p className="text-xs text-sand-500 mt-0.5">de rotation</p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ═══ STATS ═══ */}
      <section className="border-y border-sand-100 bg-sand-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
          {[
            { value: '6', label: 'Espaces métier' },
            { value: '100 %', label: 'Réseau local' },
            { value: '0', label: 'Abonnement cloud' },
            { value: '< 5 min', label: 'Mise en route' },
          ].map((s, i) => (
            <Reveal key={s.label} from="up" delay={i * 90}>
              <p className="font-display font-bold text-3xl sm:text-4xl text-sand-900">{s.value}</p>
              <p className="text-sm text-sand-500 mt-1">{s.label}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ═══ FEATURES ═══ */}
      <section id="features" className="max-w-6xl mx-auto px-4 sm:px-6 py-20 lg:py-28 scroll-mt-24">
        <Reveal from="up">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-sm font-semibold text-tchop-600 uppercase tracking-wider">Fonctionnalités</span>
            <h2 className="mt-3 font-display font-bold text-3xl sm:text-4xl tracking-tight">
              Tout ce qu’il faut pour servir vite et bien
            </h2>
            <p className="mt-4 text-lg text-sand-500">Une plateforme unique qui relie la salle, la cuisine et la caisse.</p>
          </div>
        </Reveal>

        <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((f, i) => (
            <Reveal key={f.title} from="up" delay={(i % 3) * 100}>
              <div className="group h-full bg-white rounded-2xl border border-sand-200 hover:border-tchop-200 hover:shadow-card-lg hover:-translate-y-1 transition-all duration-300 p-6">
                <div className="w-12 h-12 rounded-xl bg-sand-900 text-white flex items-center justify-center transition-all duration-300 group-hover:bg-tchop-600 group-hover:scale-110 group-hover:-rotate-3">
                  <f.icon className="w-6 h-6" />
                </div>
                <h3 className="mt-4 font-display font-semibold text-lg">{f.title}</h3>
                <p className="mt-2 text-sm text-sand-500 leading-relaxed">{f.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ═══ SHOWCASE (alterné image / texte) ═══ */}
      <section id="showcase" className="bg-sand-50 border-y border-sand-100 scroll-mt-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-20 lg:py-28 space-y-20 lg:space-y-28">
          {SHOWCASE.map((s) => (
            <div key={s.title} className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
              <Reveal from={s.reverse ? 'right' : 'left'} className={s.reverse ? 'lg:order-2' : ''}>
                <span className="text-sm font-semibold text-tchop-600 uppercase tracking-wider">{s.tag}</span>
                <h3 className="mt-3 font-display font-bold text-2xl sm:text-3xl tracking-tight">{s.title}</h3>
                <p className="mt-4 text-lg text-sand-500 leading-relaxed">{s.desc}</p>
                <ul className="mt-6 space-y-3">
                  {s.points.map((p, i) => (
                    <Reveal key={p} from="up" delay={120 + i * 90}>
                      <li className="flex items-center gap-3">
                        <span className="w-6 h-6 rounded-full bg-tchop-100 text-tchop-600 flex items-center justify-center shrink-0">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                        <span className="text-sand-700">{p}</span>
                      </li>
                    </Reveal>
                  ))}
                </ul>
              </Reveal>

              <Reveal from={s.reverse ? 'left' : 'right'} delay={120} className={s.reverse ? 'lg:order-1' : ''}>
                <div className="group rounded-3xl overflow-hidden shadow-float ring-1 ring-sand-900/5 aspect-[4/3]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={s.img}
                    alt={s.title}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
              </Reveal>
            </div>
          ))}
        </div>
      </section>

      {/* ═══ ESPACES ═══ */}
      <section id="spaces" className="max-w-6xl mx-auto px-4 sm:px-6 py-20 lg:py-28 scroll-mt-24">
        <Reveal from="up">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-sm font-semibold text-tchop-600 uppercase tracking-wider">Les espaces</span>
            <h2 className="mt-3 font-display font-bold text-3xl sm:text-4xl tracking-tight">Un espace dédié pour chaque métier</h2>
            <p className="mt-4 text-lg text-sand-500">Accédez directement à la démonstration de chaque interface.</p>
          </div>
        </Reveal>

        <div className="mt-14 grid grid-cols-2 lg:grid-cols-3 gap-4">
          {SPACES.map((s, i) => (
            <Reveal key={s.href} from="up" delay={(i % 3) * 90}>
              <Link
                href={s.href}
                className="group h-full bg-white rounded-2xl border border-sand-200 hover:border-tchop-300 hover:shadow-card-lg hover:-translate-y-1 transition-all duration-300 p-5 flex items-start gap-4"
              >
                <div className="bg-sand-900 group-hover:bg-tchop-600 text-white p-3 rounded-xl shrink-0 transition-all duration-300 group-hover:scale-110">
                  <s.icon className="w-6 h-6" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display font-semibold group-hover:text-tchop-600 transition-colors">{s.label}</h3>
                  <p className="text-sm text-sand-500 mt-0.5">{s.desc}</p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ═══ CTA (image de fond) ═══ */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-20 lg:pb-28">
        <Reveal from="up">
          <div className="relative rounded-3xl overflow-hidden shadow-float">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={IMG.cta} alt="Ambiance restaurant" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 bg-sand-900/80" />
            <div className="relative px-6 sm:px-12 lg:px-16 py-16 lg:py-20 text-center text-white">
              <div className="inline-flex gap-1 text-gold-400 mb-4">
                {[0, 1, 2, 3, 4].map((i) => (
                  <Star key={i} className="w-5 h-5 fill-current" style={{ animation: `float 6s ease-in-out ${i * 0.15}s infinite` }} />
                ))}
              </div>
              <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight max-w-2xl mx-auto">
                Prêt à moderniser votre restaurant ?
              </h2>
              <p className="mt-4 text-lg text-sand-200 max-w-xl mx-auto">
                Connectez-vous et découvrez tous les espaces dès maintenant.
              </p>
              <Link
                href="/login"
                className="group mt-8 inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-tchop-600 text-white font-semibold hover:bg-tchop-700 transition-all shadow-float hover:-translate-y-0.5 text-lg"
              >
                <LogIn className="w-5 h-5" />
                Se connecter
                <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ═══ FOOTER ═══ */}
      <footer className="border-t border-sand-100 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-tchop-600 text-white flex items-center justify-center">
              <UtensilsCrossed className="w-4 h-4" />
            </div>
            <span className="font-display font-bold">
              Tchopi<span className="text-tchop-600">Resto</span>
            </span>
          </div>
          <p className="text-sm text-sand-400 text-center">
            Solution de gestion de restaurant · Fonctionne en réseau local
          </p>
          <Link href="/login" className="text-sm font-medium text-tchop-600 hover:underline">
            Connexion personnel →
          </Link>
        </div>
      </footer>
    </div>
  );
}
