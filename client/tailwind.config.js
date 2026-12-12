/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      colors: {
        cream: {
          50: "#FEFBF6",
          100: "#FAF5EB",
          200: "#F2E9D8",
          300: "#E8DBC4",
        },
        charcoal: {
          50: "#F5F5F5",
          100: "#E5E5E5",
          400: "#4A4A4A",
          500: "#3A3A3A",
          700: "#252525",
          900: "#151515",
        },
        ember: {
          50: "#FFF3EA",
          100: "#FFE5D3",
          300: "#FFA366",
          400: "#FF8C42",
          500: "#F97316",
          600: "#EA580C",
        },
      },
      boxShadow: {
        soft: "0 2px 20px rgba(0,0,0,0.04)",
        card: "0 8px 30px rgba(0,0,0,0.08)",
        ember: "0 8px 24px rgba(249, 115, 22, 0.25)",
      },
      borderRadius: {
        "2.5xl": "1.25rem",
      },
    },
  },
  plugins: [],
};
