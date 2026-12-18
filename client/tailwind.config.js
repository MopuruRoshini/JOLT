/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        violetdeep: '#291052',
        royal: '#6735D8',
        electric: '#9748F5',
        lavender: '#D9B8FF',
        blush: '#F5A4D4',
        peach: '#FFB7A3',
        warmpink: '#FFE0E9',
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"Plus Jakarta Sans"', 'monospace'],
      },
      boxShadow: {
        glass: '0 24px 60px -15px rgba(41, 16, 82, 0.45), inset 0 1px 1px rgba(255, 255, 255, 0.35)',
        'glass-sm': '0 12px 32px -8px rgba(41, 16, 82, 0.32), inset 0 1px 1px rgba(255, 255, 255, 0.3)',
        glow: '0 10px 35px -5px rgba(151, 72, 245, 0.55)',
      },
    },
  },
  plugins: [],
};
