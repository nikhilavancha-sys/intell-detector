/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        darkBg: '#0f172a',
        darkCard: '#1e293b',
        primary: '#6366f1',
        secondary: '#8b5cf6',
        accentMatch: '#10b981', // Green
        accentSynonym: '#f59e0b', // Yellow
        accentSemantic: '#3b82f6', // Blue
        accentAI: '#ef4444', // Red
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
