/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./code.html', './thank-you.html'],
  theme: {
    extend: {
      colors: {
        onyx: '#0C0D0E',
        'onyx-deep': '#08090A',
        'onyx-surface': '#141517',
        'onyx-card': '#181A1D',
        'onyx-border': '#25272B',
        alabaster: '#FAFAF7',
        'alabaster-warm': '#F4F1EA',
        'stone-champagne': '#E8E2D5',
        'stone-border': '#D8D0C3',
        'gold-trevita': '#C8A86B',
        'gold-muted': '#B89758',
        'gold-light': '#E2C889',
        charcoal: '#1A1A1A',
        'charcoal-muted': '#4A4A4A',
        'charcoal-subtle': '#707070',
      },
      fontFamily: {
        serif: ["'Cormorant Garamond'", 'Georgia', 'serif'],
        display: ["'Cormorant Garamond'", 'Georgia', 'serif'],
        sans: ["'Manrope'", 'system-ui', '-apple-system', 'sans-serif'],
        body: ["'Manrope'", 'system-ui', '-apple-system', 'sans-serif'],
      },
      letterSpacing: {
        'widest-plus': '0.24em',
        monograph: '0.18em',
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/container-queries'),
  ],
};
