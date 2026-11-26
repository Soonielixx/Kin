/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        crema: '#FAF6EE',
        arena: '#E6D8C3',
        jade: { DEFAULT: '#1E463A', medio: '#2E6F5E', claro: '#E4EEEA' },
        oro: { DEFAULT: '#C59B27', claro: '#F4EAD0' },
        terracota: '#B85038',
        tinta: '#2B2A26',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        laser: { '0%,100%': { top: '8%' }, '50%': { top: '88%' } },
        fadeUp: { from: { opacity: '0', transform: 'translateY(8px)' }, to: { opacity: '1', transform: 'none' } },
        pulseDot: { '0%,100%': { opacity: '0.35' }, '50%': { opacity: '1' } },
      },
      animation: {
        laser: 'laser 2.4s ease-in-out infinite',
        fadeUp: 'fadeUp .35s ease-out both',
        pulseDot: 'pulseDot 1.6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
