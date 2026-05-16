import type { Config } from 'tailwindcss'

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: { 900: '#0A1628', 800: '#0F2040', 700: '#162B55', 600: '#1D3A72' },
        blue: { 500: '#1E6FBF', 400: '#2980D9', 300: '#5BA3E8' },
        teal: { 500: '#00B4D8', 400: '#48CAE4', 300: '#90E0EF' },
        risk: { red: '#EF4444', amber: '#F59E0B', green: '#10B981' },
        neutral: { 900: '#111827', 800: '#1F2937', 700: '#374151', 400: '#9CA3AF', 200: '#E5E7EB', 100: '#F3F4F6', 50: '#F9FAFB' }
      },
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
        mono: ['DM Mono', 'monospace']
      },
      animation: {
        'pulse-subtle': 'pulse-subtle 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        'pulse-subtle': {
          '0%, 100%': { transform: 'scale(1)', opacity: '1' },
          '50%': { transform: 'scale(1.1)', opacity: '0.8' },
        }
      }
    },
  },
  plugins: [],
} satisfies Config