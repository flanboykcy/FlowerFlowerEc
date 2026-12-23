/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ff: {
          vino: 'var(--ff-vino)',
          burdeos: 'var(--ff-burdeos)',
          cereza: 'var(--ff-cereza)',
          coral: 'var(--ff-coral)',
          bg: 'var(--ff-bg)',
          surface: 'var(--ff-surface)',
          blush: 'var(--ff-blush)',
          border: 'var(--ff-border)',
          text: 'var(--ff-text)',
          muted: 'var(--ff-text-muted)',
          whatsapp: 'var(--ff-whatsapp)',
        },
      },
      fontFamily: {
        serif: ['"Fraunces"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'ff-soft': '0 10px 30px -10px rgba(74, 9, 16, 0.08)',
        'ff-card': '0 6px 24px -8px rgba(74, 9, 16, 0.08)',
        'ff-hover': '0 18px 40px -12px rgba(74, 9, 16, 0.14)',
        'ff-mega': '0 24px 56px -14px rgba(74, 9, 16, 0.16)',
      },
    },
  },
  plugins: [],
};
