/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        google: {
          blue: '#1A73E8',
          'blue-light': '#E8F0FE',
          'blue-dark': '#1557B0',
          red: '#EA4335',
          'red-light': '#FCE8E6',
          green: '#34A853',
          'green-light': '#E6F4EA',
          yellow: '#F9AB00',
          'yellow-light': '#FEF7E0',
          gray: {
            50: '#F8F9FA',
            100: '#F1F3F4',
            200: '#E8EAED',
            300: '#DADCE0',
            400: '#BDC1C6',
            500: '#9AA0A6',
            600: '#80868B',
            700: '#5F6368',
            800: '#3C4043',
            900: '#202124',
          }
        }
      },
      fontFamily: {
        google: ['Google Sans', 'sans-serif'],
        roboto: ['Roboto', 'sans-serif'],
      },
      borderRadius: {
        'pill': '24px',
      }
    },
  },
  plugins: [],
}