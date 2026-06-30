export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#ecfdf8',
          100: '#d1faee',
          500: '#10b981',
          600: '#059669',
          700: '#047857'
        },
        ink: '#17212b'
      },
      boxShadow: {
        soft: '0 12px 32px rgba(15, 23, 42, 0.10)'
      }
    }
  },
  plugins: []
};
