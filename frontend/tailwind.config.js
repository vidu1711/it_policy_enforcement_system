/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        navy: { 600: '#1e3a5f', 700: '#152a45', 800: '#0f1f33' },
        teal: { 400: '#2dd4bf', 500: '#14b8a6', 600: '#0d9488' },
        accent: { purple: '#8b5cf6', violet: '#7c3aed' },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-mesh': 'linear-gradient(135deg, #1e3a5f 0%, #0d9488 50%, #7c3aed 100%)',
      },
    },
  },
  plugins: [],
};
