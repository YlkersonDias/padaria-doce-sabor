/** @type {import('tailwindcss').Config} */
// Cores tiradas da fachada da loja: letreiro amarelo, parede bordô,
// letras marrons do letreiro e o cinza da calçada.
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Amarelo do letreiro (#F0B53E em 400)
        mostarda: {
          50: '#FEF8E8',
          100: '#FCEDC4',
          200: '#F9DD92',
          300: '#F5CA62',
          400: '#F0B53E',
          500: '#DEA02A',
          600: '#B9821B',
        },
        // Bordô da parede (#7A2E2A em 600)
        bordo: {
          50: '#FAF0EF',
          100: '#F1DAD8',
          200: '#E0B3AF',
          300: '#C4837D',
          400: '#A2544D',
          500: '#8A3A33',
          600: '#7A2E2A',
          700: '#62231F',
          800: '#451814',
          900: '#2E0F0C',
        },
        // Creme da massa crua e da farinha: fundo das páginas e dos arcos
        creme: {
          50: '#FFFBF5',
          100: '#FBF3E7',
          200: '#F4E4CC',
          300: '#E9CFA9',
        },
        // Marrom das letras do letreiro
        letreiro: '#4A2A1F',
        // Cinza da calçada e do reboco
        pedra: {
          50: '#F5F3F2',
          100: '#ECE8E6',
          200: '#DCD5D2',
          300: '#BDB3AE',
          400: '#958A85',
          500: '#6E635E',
        },
      },
      fontFamily: {
        sans: ['Outfit', 'system-ui', 'sans-serif'],
        serif: ['"Young Serif"', 'Georgia', 'serif'],
      },
      keyframes: {
        'subir': {
          '0%': { transform: 'translateY(100%)' },
          '100%': { transform: 'translateY(0)' },
        },
        'aparecer': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'pulso': {
          '0%, 100%': { transform: 'scale(1)' },
          '40%': { transform: 'scale(1.18)' },
        },
      },
      animation: {
        subir: 'subir 0.28s cubic-bezier(0.2, 0.8, 0.2, 1) both',
        aparecer: 'aparecer 0.2s ease-out both',
        pulso: 'pulso 0.35s ease-out',
      },
    },
  },
  plugins: [],
};
