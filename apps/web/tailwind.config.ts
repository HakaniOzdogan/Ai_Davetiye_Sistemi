import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      // ── Tasarım Sistemi v1.0 — DavetiyeAI_Tasarim_Sistemi_v1.md §2 ──────────
      colors: {
        // Altın Sarı — birincil: aksiyon butonları, vurgu
        gold: {
          50:  '#FDFAF2',
          100: '#F9F0D6',
          200: '#F2DC9E',
          300: '#E8C55A',
          400: '#D4A017',
          500: '#B8860B',
          600: '#9A6F08',
          700: '#7C5C2E',
          800: '#5C4020',
          900: '#3A2710',
        },
        // Bej — ikincil: yüzeyler, kartlar
        bej: {
          50:  '#FEFCF8',
          100: '#FAF6EE',
          200: '#F3EBD8',
          300: '#E8DAC0',
          400: '#D4C4A0',
          500: '#B8A882',
          600: '#9A8A65',
          700: '#7A6A48',
        },
        // Krem — vurgu: davetiye önizleme, özel kutular
        krem: {
          50:  '#FFFEF9',
          100: '#FFF8E8',
          200: '#FFF0CC',
          300: '#FFE49A',
        },
        // Kahve — metin renkleri (siyah kullanılmaz)
        kahve: {
          100: '#D4B896',
          300: '#A07848',
          500: '#6B4E26',
          700: '#3D2C14',
          900: '#1A1208',
        },
        // Anlamsal renkler §2.2
        success: {
          DEFAULT: '#5A7A3A',
          light:   '#EDF4E6',
          border:  '#A8C88A',
          text:    '#3A5C28',
        },
        warning: {
          DEFAULT: '#C47A1A',
          light:   '#FEF4E0',
          border:  '#E8C070',
          text:    '#8A5010',
        },
        error: {
          DEFAULT: '#8B3A2A',
          light:   '#F9EAE7',
          border:  '#D4907A',
          text:    '#6A2818',
        },
        info: {
          DEFAULT: '#2A5A7A',
          light:   '#E6F0F8',
        },
      },

      // ── Tipografi §3 ──────────────────────────────────────────────────────────
      fontFamily: {
        display: ['var(--font-cormorant)', 'Georgia', 'serif'],
        body:    ['var(--font-inter)', 'system-ui', 'sans-serif'],
        // Kısayollar
        sans:   ['var(--font-inter)', 'system-ui', 'sans-serif'],
        serif:  ['var(--font-cormorant)', 'Georgia', 'serif'],
      },
      fontSize: {
        'display': ['clamp(36px,5vw,48px)', { lineHeight: '1.15', letterSpacing: '-0.02em' }],
        'h1':      ['clamp(28px,4vw,36px)', { lineHeight: '1.2',  letterSpacing: '-0.02em' }],
        'h2':      ['clamp(22px,3vw,28px)', { lineHeight: '1.25' }],
        'h3':      ['20px',                 { lineHeight: '1.3',  fontWeight: '600' }],
        'h4':      ['16px',                 { lineHeight: '1.4',  fontWeight: '600' }],
        'body-lg': ['16px',                 { lineHeight: '1.7' }],
        'body':    ['14px',                 { lineHeight: '1.6' }],
        'body-sm': ['13px',                 { lineHeight: '1.5' }],
        'caption': ['12px',                 { lineHeight: '1.4' }],
        'label':   ['11px',                 { lineHeight: '1.3', fontWeight: '500' }],
        'invite':  ['21px',                 { lineHeight: '1.8' }],
      },

      // ── Köşe Yarıçapı §4.3 ────────────────────────────────────────────────────
      borderRadius: {
        'sm':   '4px',
        'md':   '8px',
        'lg':   '12px',
        'xl':   '16px',
        '2xl':  '24px',
        'full': '9999px',
      },

      // ── Boşluk §4.1 ───────────────────────────────────────────────────────────
      spacing: {
        '1':  '4px',
        '2':  '8px',
        '3':  '12px',
        '4':  '16px',
        '5':  '20px',
        '6':  '24px',
        '8':  '32px',
        '10': '40px',
        '12': '48px',
        '16': '64px',
        '24': '96px',
      },

      // ── Gölge — davetiye önizleme kartı §5.3 ─────────────────────────────────
      boxShadow: {
        'invite': '0 2px 12px rgba(180, 140, 60, 0.10)',
        'card':   '0 1px 3px rgba(58, 39, 16, 0.08)',
        'sm':     '0 1px 2px rgba(58, 39, 16, 0.05)',
      },

      // ── Izgara §4.2 ───────────────────────────────────────────────────────────
      maxWidth: {
        'page': '1280px',
      },

      // ── Animasyon ─────────────────────────────────────────────────────────────
      keyframes: {
        'slide-in': {
          from: { transform: 'translateX(100%)', opacity: '0' },
          to:   { transform: 'translateX(0)',    opacity: '1' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to:   { opacity: '1' },
        },
        'pulse-gold': {
          '0%,100%': { backgroundColor: '#F9F0D6' },
          '50%':     { backgroundColor: '#F2DC9E' },
        },
      },
      animation: {
        'slide-in':   'slide-in 200ms ease-out',
        'fade-in':    'fade-in 300ms ease-out',
        'pulse-gold': 'pulse-gold 2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}

export default config
