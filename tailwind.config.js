/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{vue,js,ts}'],
  theme: {
    extend: {
      colors: {
        ivory: '#FFFDFB',
        blush: {
          50: '#FDF7F7',
          100: '#FBECEE',
          200: '#F6DCE0',
          300: '#ECC5CB',
          400: '#DFABB3',
          500: '#C8828A',
          600: '#B66C75',
          700: '#98525B',
        },
        champagne: '#F7EFEA',
        ink: {
          DEFAULT: '#4A3638',
          soft: '#6E5659',
          muted: '#9D8285',
        },
      },
      fontFamily: {
        sans: ['Prompt', 'Sarabun', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        thai: ['Prompt', 'Sarabun', 'sans-serif'],
        serif: ['Cormorant Garamond', 'Georgia', 'serif'],
        script: ['Great Vibes', 'cursive'],
      },
      boxShadow: {
        'soft-card': '0 14px 40px -12px rgba(176, 114, 123, 0.16), 0 4px 12px -4px rgba(176, 114, 123, 0.08)',
        'rose-btn': '0 10px 24px -6px rgba(190, 113, 122, 0.45)',
        'envelope': '0 24px 60px -15px rgba(135, 82, 89, 0.25)',
      },
    },
  },
  plugins: [],
}
