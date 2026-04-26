/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        white: 'rgb(var(--tw-color-white) / <alpha-value>)',
        background: 'var(--background)',
        foreground: 'var(--foreground)',
        neon: {
          blue: 'rgb(var(--neon-blue) / <alpha-value>)',
          cyan: 'rgb(var(--neon-cyan) / <alpha-value>)',
          purple: 'rgb(var(--neon-purple) / <alpha-value>)',
        },
        purple: { 400: 'rgb(var(--tw-purple-400) / <alpha-value>)', 500: 'rgb(var(--tw-purple-500) / <alpha-value>)' },
        blue: { 400: 'rgb(var(--tw-blue-400) / <alpha-value>)', 500: 'rgb(var(--tw-blue-500) / <alpha-value>)' },
        cyan: { 400: 'rgb(var(--tw-cyan-400) / <alpha-value>)', 500: 'rgb(var(--tw-cyan-500) / <alpha-value>)' },
        red: { 400: 'rgb(var(--tw-red-400) / <alpha-value>)', 500: 'rgb(var(--tw-red-500) / <alpha-value>)' },
        yellow: { 400: 'rgb(var(--tw-yellow-400) / <alpha-value>)', 500: 'rgb(var(--tw-yellow-500) / <alpha-value>)' },
        green: { 400: 'rgb(var(--tw-green-400) / <alpha-value>)', 500: 'rgb(var(--tw-green-500) / <alpha-value>)' },
        slate: {
          950: 'rgb(var(--tw-color-slate-950) / <alpha-value>)',
          900: 'rgb(var(--tw-color-slate-900) / <alpha-value>)',
          800: 'rgb(var(--tw-color-slate-800) / <alpha-value>)',
          700: 'rgb(var(--tw-color-slate-700) / <alpha-value>)',
          600: 'rgb(var(--tw-color-slate-600) / <alpha-value>)',
          500: 'rgb(var(--tw-color-slate-500) / <alpha-value>)',
          400: 'rgb(var(--tw-color-slate-400) / <alpha-value>)',
          300: 'rgb(var(--tw-color-slate-300) / <alpha-value>)',
          200: 'rgb(var(--tw-color-slate-200) / <alpha-value>)',
        }
      }
    },
  },
  plugins: [],
}
