/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'sans-serif'], // Font chữ hiện đại, trẻ trung
      },
      colors: {
        vnpt: {
          blue: '#005BAA',
          darkBlue: '#003B73',
          orange: '#F37021',
          cyan: '#00E5FF', // Màu neon cho GenZ
        }
      },
      boxShadow: {
        'glow-blue': '0 0 20px rgba(0, 91, 170, 0.4)',
        'glow-orange': '0 0 20px rgba(243, 112, 33, 0.4)',
        'soft': '0 10px 40px -10px rgba(0,0,0,0.1)',
      }
    },
  },
  plugins: [],
}