import type { Config } from 'tailwindcss';

// Token warna & font disalin 1:1 dari tailwind.config prototipe index.html
const config: Config = {
  darkMode: 'class',
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-jakarta)', '"Plus Jakarta Sans"', 'var(--font-inter)', 'Inter', 'sans-serif'],
      },
      spacing: { '13': '3.25rem' },
      colors: {
        pageBg: '#F3F6F9',
        cardBorder: '#DCE3EB',
        navySidebar: '#0B192C',
        navyBanner: '#0E1E33',
        cyanBrand: {
          DEFAULT: '#0D8A99',
          dark: '#0A6E7A',
          bright: '#26D6E8',
          soft: '#E3F6F8',
          header: '#CBEFF3',
        },
        coralBrand: {
          DEFAULT: '#C94A2A',
          orange: '#D95A3B',
          soft: '#FDF0EC',
          text: '#B53E20',
          border: '#F6C8BC',
        },
      },
    },
  },
  plugins: [],
};

export default config;
