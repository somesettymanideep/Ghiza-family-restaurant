/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ghiza: {
          green: "#0D5C47",
          "green-dark": "#094435",
          gold: "#C8962E",
          "gold-soft": "#FBF3E2",
          bg: "#F7F5F0",
          ink: "#14231E",
          muted: "#4B5D57",
          border: "#DDD8CC",
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', "Georgia", "serif"],
        sans: ['"Plus Jakarta Sans"', "system-ui", "sans-serif"],
      },
      borderRadius: {
        card: "12px",
      },
    },
  },
  plugins: [],
};
