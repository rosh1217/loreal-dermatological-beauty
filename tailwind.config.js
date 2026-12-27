/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Luxury editorial palette
        ivory: {
          50: '#FFFFFF',
          100: '#FAF6F1',
          200: '#F2E9E1',
        },
        blush: '#EAD5D0',
        'dusty-rose': '#B77F8A',
        champagne: '#C5A58D',
        plum: '#593B68',
        mauve: '#B9A2C8',
        lilac: '#F1E8EC',
        mist: '#FAF6F1',
        aubergine: '#302438',
        'body-grey': '#625B65',
        'soft-border': '#E8DDD6',
        'soft-pink': '#EAD5D0',
        success: '#477A65',

        // Remapped legacy tokens so every page inherits the luxury palette consistently
        cream: {
          50: '#FFFFFF',
          200: '#FAF6F1',
        },
        taupe: {
          200: '#F5EDE7',
          300: '#E8DDD6',
          400: '#C5A58D',
        },
        espresso: {
          50: '#FAF6F1',
          400: '#625B65',
          700: '#302438',
          900: '#302438',
        },
        amber: {
          radiant: '#B77F8A',
        },
        clay: {
          DEFAULT: '#9E626E',
          light: '#C996A0',
        },
        gold: {
          DEFAULT: '#C5A58D',
          light: '#EAD5D0',
        },
        playful: {
          cream: '#FAF6F1',
        },
        ink: '#302438',
        cobalt: '#B77F8A',
        lime: '#EAD5D0',
        peach: '#EAD5D0',
        sky: '#F5EDE7',
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        editorial: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"Space Mono"', 'monospace'],
      },
      borderRadius: {
        card: '16px',
        playful: '16px',
      },
      boxShadow: {
        glow: '0 10px 30px -10px rgba(183, 127, 138, 0.35)',
        card: '0 6px 24px -10px rgba(48, 36, 56, 0.08)',
        cardHover: '0 16px 36px -12px rgba(48, 36, 56, 0.14)',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(14px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        dropIn: {
          from: { opacity: '0', transform: 'translateY(-6px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        fadeIn: 'fadeIn 0.26s ease-out both',
        slideUp: 'slideUp 0.28s ease-out both',
        dropIn: 'dropIn 0.18s ease-out both',
      },
    },
  },
  plugins: [],
};
