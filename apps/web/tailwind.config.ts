import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // DavetiyeAI marka renkleri
        brand: {
          50: '#FFF8E8',
          100: '#FEF0CC',
          200: '#FCDF99',
          300: '#FAC95C',
          400: '#F7B02A',
          500: '#E8960F',
          600: '#C87A09',
          700: '#A05E0B',
          800: '#7A4910',
          900: '#5D3710',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        serif: ['var(--font-playfair)', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
}

export default config
