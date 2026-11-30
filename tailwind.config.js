/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        warehouse: {
          dark: '#0f172a',
          surface: '#1e293b',
          accent: '#3b82f6',
        }
      }
    },
  },
  plugins: [],
}
