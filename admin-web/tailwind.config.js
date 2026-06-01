/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cinema: {
          dark: '#0f0f14',
          darker: '#0a0a0e',
          red: '#dc2626',
          card: '#16161d',
          border: 'rgba(255,255,255,0.06)',
        },
        primary: {
          700: '#374151',
          800: '#1f2937',
          900: '#111827',
          950: '#0a0a0e',
        },
        accent: {
          400: '#fb923c',
          500: '#f97316',
        },
      },
    },
  },
  plugins: [],
}
