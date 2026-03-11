/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        app: '#070b14',
        panel: 'rgba(15, 23, 42, 0.62)',
        accent: {
          cyan: '#54d0ff',
          mint: '#5efcb0',
          amber: '#ffbf63',
          coral: '#ff7a8a',
        },
      },
      fontFamily: {
        display: ['Sora', 'sans-serif'],
        body: ['Space Grotesk', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(84,208,255,0.32), 0 18px 40px rgba(0,0,0,0.35)',
      },
      keyframes: {
        rise: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
      animation: {
        rise: 'rise 0.45s ease-out forwards',
        float: 'float 7s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
