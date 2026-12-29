/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        sage: {
          50: "#f2f8f4",
          100: "#e1efe5",
          200: "#c4dfcc",
          300: "#9ac7a8",
          400: "#6aa77e",
          500: "#478a5f",
          600: "#346e49",
          700: "#2a573c",
          800: "#244632",
          900: "#1e3a29",
          950: "#0f2016",
        },
        soil: {
          50: "#faf8f5",
          100: "#f2ede4",
          200: "#e3d8c7",
          300: "#d0bea4",
          400: "#b89f7d",
          500: "#a58560",
          600: "#8f6f4f",
          700: "#755841",
          800: "#604938",
          900: "#4f3d30",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
      },
    },
  },
  plugins: [],
};
