import colors from 'tailwindcss/colors';

export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      // The app's main colour is written as "teal" all over the components; it is violet now.
      // Changing this one line re-colours the whole app.
      colors: { teal: colors.violet },
      fontFamily: {
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
        display: ['Fredoka', '"DM Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
