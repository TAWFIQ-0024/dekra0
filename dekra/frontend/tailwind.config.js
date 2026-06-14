/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        'dekra-green': '#006B3F',
        'dekra-green-light': '#00A851',
        'dekra-green-dark': '#004D2C',
        'dekra-navy': '#0F172A',
        'dekra-blue': '#2563EB',
        'dekra-gray': '#F1F5F9',
      },
      fontFamily: { 'outfit': ['Outfit', 'sans-serif'] }
    },
  },
  plugins: [],
}
