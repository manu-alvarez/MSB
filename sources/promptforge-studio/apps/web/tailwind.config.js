/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      colors: {
        background: 'rgb(var(--background) / <alpha-value>)',
        foreground: 'rgb(var(--foreground) / <alpha-value>)',
        surface: 'rgb(var(--surface) / <alpha-value>)',
        'surface-highlight': 'rgb(var(--surface-highlight) / <alpha-value>)',
        primary: 'rgb(var(--primary) / <alpha-value>)',
        secondary: 'rgb(var(--secondary) / <alpha-value>)',
        accent: 'rgb(var(--accent) / <alpha-value>)',
        primaryForeground: 'rgb(var(--primary-foreground) / <alpha-value>)',
        border: 'rgb(var(--border) / <alpha-value>)',
        danger: 'rgb(var(--danger) / <alpha-value>)',
      },
      boxShadow: {
        'glow': '0 0 20px -5px rgb(var(--primary) / 0.8), 0 0 40px -10px rgb(var(--secondary) / 0.5)',
        'glow-lg': '0 0 35px -5px rgb(var(--primary) / 0.9), 0 0 60px -10px rgb(var(--secondary) / 0.6)',
        'surface': '0 10px 30px -5px rgba(0, 150, 255, 0.2), inset 0 0 15px rgba(0, 255, 200, 0.1)',
        'float': '0 30px 60px -10px rgba(0, 150, 255, 0.4), inset 0 0 20px rgba(0, 255, 200, 0.3)',
      },
      backgroundImage: {
        'mesh': 'radial-gradient(at 40% 20%, rgba(var(--primary) / 0.15) 0px, transparent 50%), radial-gradient(at 80% 0%, rgba(var(--secondary) / 0.15) 0px, transparent 50%), radial-gradient(at 0% 50%, rgba(var(--accent) / 0.1) 0px, transparent 50%)',
      }
    },
  },
  plugins: [],
}
