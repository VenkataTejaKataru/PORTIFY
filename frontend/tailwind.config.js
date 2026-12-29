/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        obsidian: '#080B14',
        midnight: '#101525',
        elevated: '#141B30',
        'glass-surface': 'rgba(255,255,255,0.05)',
        violet: {
          primary: '#8B5CF6',
          accent: '#C084FC',
        },
        cyan: {
          brand: '#06B6D4',
        },
        ink: '#F8FAFC',
        muted: '#94A3B8',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
        space: ['"Space Grotesk"', 'Inter', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(135deg, #8B5CF6 0%, #3B82F6 50%, #06B6D4 100%)',
        'brand-soft': 'linear-gradient(135deg, rgba(139,92,246,0.18) 0%, rgba(6,182,212,0.14) 100%)',
      },
      boxShadow: {
        glass: '0 8px 32px rgba(0, 0, 0, 0.36), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
        'glass-hover': '0 16px 48px rgba(0, 0, 0, 0.48), 0 0 0 1px rgba(139, 92, 246, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.14)',
        primary: '0 10px 30px -8px rgba(139, 92, 246, 0.45)',
      },
      animation: {
        'aurora-slow': 'aurora 18s ease-in-out infinite alternate',
        'float-slow': 'floatY 7s ease-in-out infinite',
        shimmer: 'shimmer 2.8s linear infinite',
      },
      keyframes: {
        aurora: {
          '0%': { transform: 'translate3d(-4%, -2%, 0) scale(1)' },
          '50%': { transform: 'translate3d(4%, 3%, 0) scale(1.06)' },
          '100%': { transform: 'translate3d(-2%, 4%, 0) scale(1.02)' },
        },
        floatY: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [],
};
