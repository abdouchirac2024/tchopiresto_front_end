import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // ═══════════════════════════════════════
        // TchopiResto — Palette professionnelle
        // (noms de classes conservés pour tout le projet)
        // ═══════════════════════════════════════

        // Orange de marque (Primary) — remplace l'ancien "tchop"
        tchop: {
          50:  '#FFF5ED',
          100: '#FFE8D4',
          200: '#FFCDA8',
          300: '#FFAB71',
          400: '#FF9550',
          500: '#FF8F42',
          600: '#FF822E', // ← PRIMARY = couleur de marque #FF822E
          700: '#ED6614', // ← survol (plus foncé)
          800: '#B94D10',
          900: '#8A3B12',
          950: '#451906',
        },

        // Ambre (Secondary / highlight) — accent universel
        gold: {
          50:  '#FFFBEB',
          100: '#FEF3C7',
          200: '#FDE68A',
          300: '#FCD34D',
          400: '#FBBF24',
          500: '#F59E0B',
          600: '#D97706', // ← SECONDARY
          700: '#B45309',
          800: '#92400E',
          900: '#78350F',
        },

        // Rouge (Danger)
        fire: {
          50:  '#FEF2F2',
          100: '#FEE2E2',
          200: '#FECACA',
          300: '#FCA5A5',
          400: '#F87171',
          500: '#EF4444',
          600: '#DC2626', // ← DANGER
          700: '#B91C1C',
          800: '#991B1B',
          900: '#7F1D1D',
        },

        // Neutres charbon (dérivés de #3C3C3C) — remplace l'ancien "sand"
        sand: {
          50:  '#F7F7F7',
          100: '#EFEFEF',
          200: '#E2E2E2',
          300: '#CFCFCF',
          400: '#A3A3A3',
          500: '#757575',
          600: '#565656',
          700: '#464646',
          800: '#3C3C3C', // ← couleur charbon #3C3C3C
          900: '#2B2B2B',
          950: '#1A1A1A',
        },
      },

      fontFamily: {
        display: ['var(--font-outfit)', 'Outfit', 'system-ui', 'sans-serif'],
        body:    ['var(--font-inter)', 'Inter', 'system-ui', 'sans-serif'],
        mono:    ['JetBrains Mono', 'monospace'],
      },

      borderRadius: {
        'xl':  '0.875rem',
        '2xl': '1rem',
        '3xl': '1.5rem',
      },

      boxShadow: {
        'card':    '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)',
        'card-lg': '0 4px 12px rgba(0,0,0,0.08)',
        'float':   '0 8px 30px rgba(0,0,0,0.12)',
      },

      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'slide-up':   'slideUp 0.3s ease-out',
        'slide-down': 'slideDown 0.3s ease-out',
        'fade-in':    'fadeIn 0.2s ease-out',
        'float':      'float 6s ease-in-out infinite',
        'float-slow': 'float 9s ease-in-out infinite',
        'blob':       'blob 14s ease-in-out infinite',
        'shimmer':    'shimmer 2.5s linear infinite',
        'gradient':   'gradient 8s ease infinite',
        'spin-slow':  'spin 14s linear infinite',
      },

      keyframes: {
        slideUp: {
          '0%':   { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)',     opacity: '1' },
        },
        slideDown: {
          '0%':   { transform: 'translateY(-10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)',      opacity: '1' },
        },
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%':      { transform: 'translateY(-12px)' },
        },
        blob: {
          '0%, 100%': { transform: 'translate(0, 0) scale(1)' },
          '33%':      { transform: 'translate(20px, -30px) scale(1.08)' },
          '66%':      { transform: 'translate(-20px, 20px) scale(0.94)' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        gradient: {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%':      { backgroundPosition: '100% 50%' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
