/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ff: {
          vino: '#7A0F18',
          burdeos: '#4A0910',
          cereza: '#C21F2D',
          coral: '#EC6B5E',
          bg: '#FFF8F3',
          surface: '#FFFFFF',
          blush: '#FBEAE8',
          border: '#EFE0DA',
          text: '#2B1416',
          muted: '#6E4F52',
          whatsapp: '#1E8E4E',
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
