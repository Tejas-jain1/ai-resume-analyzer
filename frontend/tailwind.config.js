/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        navy: {
          950: '#070b16',
          900: '#0b1121',
          850: '#10182d',
          800: '#15203b',
          700: '#1e2c4f',
        },
      },
      boxShadow: {
        glow: '0 0 32px -8px rgba(99, 102, 241, 0.35)',
        'glow-violet': '0 0 36px -10px rgba(139, 92, 246, 0.4)',
      },
    },
  },
  plugins: [],
};
