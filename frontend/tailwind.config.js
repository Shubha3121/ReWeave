/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
          950: '#052e16',
        },
        sage: {
          50: '#f5f7f5',
          100: '#e8ede8',
          200: '#d1dbd1',
          300: '#adc0ae',
          400: '#86A789',
          500: '#6d8e70',
          600: '#557257',
          700: '#445a46',
          800: '#38483a',
          900: '#2e3c30',
        },
        warmbg: '#F8FAF5',
        earthbeige: '#E8E3D9',
        charcoal: '#1F2937',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
