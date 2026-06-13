/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cyber: {
          dark: '#030712',
          card: 'rgba(15, 23, 42, 0.45)',
          blue: '#00f0ff',
          purple: '#d946ef',
          violet: '#8b5cf6',
          pink: '#ec4899',
          green: '#10b981',
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'sans-serif'],
      },
      animation: {
        'float-slow': 'float 8s ease-in-out infinite',
        'float-medium': 'float 5s ease-in-out infinite',
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'spin-slow': 'spin 15s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-15px)' },
        },
        'pulse-glow': {
          '0%, 100%': { 
            opacity: 0.6,
            filter: 'drop-shadow(0 0 10px rgba(0, 240, 255, 0.4))'
          },
          '50%': { 
            opacity: 1,
            filter: 'drop-shadow(0 0 20px rgba(0, 240, 255, 0.8))'
          },
        }
      },
      boxShadow: {
        'neon-blue': '0 0 15px rgba(0, 240, 255, 0.5)',
        'neon-purple': '0 0 15px rgba(217, 70, 239, 0.5)',
        'neon-hover': '0 0 25px rgba(0, 240, 255, 0.8), 0 0 50px rgba(217, 70, 239, 0.4)',
      }
    },
  },
  plugins: [],
}
