/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: '#14213D',
        burgundy: '#6D1F36',
        gold: '#C6A15B',
        ivory: '#F8F6F0',
        lightgrey: '#F1F3F5',
        darktext: '#252B36',
        mutedtext: '#687080',
        success: '#198754',
        danger: '#DC3545',
      },
      fontFamily: {
        sans: ['"Source Sans 3"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        serif: ['"Playfair Display"', 'ui-serif', 'Georgia', 'serif'],
      },
      boxShadow: {
        soft: '0 4px 14px rgba(20, 33, 61, 0.08)',
      }
    },
  },
  plugins: [],
}
