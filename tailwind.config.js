/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#6C4AB6',
          deep: '#493078',
          lavender: '#F6F2FC',
          'lavender-light': '#EDE5FA',
          'lavender-hover': '#E4D9F8',
          white: '#FFFFFF',
          text: '#282238',
          muted: '#777184',
          success: '#2E946B',
          warning: '#E5A33D',
          emergency: '#D94343',
        },
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'card': '0 2px 10px rgba(73, 48, 120, 0.04), 0 1px 3px rgba(73, 48, 120, 0.03)',
        'card-hover': '0 10px 25px -5px rgba(108, 74, 182, 0.1), 0 8px 10px -6px rgba(108, 74, 182, 0.06)',
        'float': '0 20px 35px -10px rgba(108, 74, 182, 0.15)',
      },
    },
  },
  plugins: [],
}
