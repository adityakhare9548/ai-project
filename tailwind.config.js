/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: {
          DEFAULT: '#08090F',
          surface: '#10121B',
          elevated: '#161926',
          border: 'rgba(255,255,255,0.08)',
        },
        qb: {
          orange: '#FF7138',
          purple: '#9166FF',
          cyan: '#35D8FF',
          emerald: '#22C55E',
          rose: '#FF4D6D',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        accent: ['Sora', 'sans-serif'],
      },
      boxShadow: {
        'glow-orange': '0 0 30px rgba(255, 113, 56, 0.32)',
        'glow-purple': '0 0 30px rgba(145, 102, 255, 0.30)',
        'glow-cyan': '0 0 30px rgba(53, 216, 255, 0.28)',
      },
      animation: {
        'float-slow': 'float 6s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 3s ease-in-out infinite',
        'gradient-x': 'gradientX 8s ease infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-14px)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: '0.55' },
          '50%': { opacity: '1' },
        },
        gradientX: {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
      },
    },
  },
  plugins: [],
}
