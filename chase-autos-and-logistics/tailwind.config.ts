import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // CHASE AUTOS AND LOGISTICS brand palette
        navy: {
          DEFAULT: "#071B3A",
          deep: "#06142D",
          50: "#F4F6FA",
          100: "#E6EAF3",
          200: "#C6D0E3",
          300: "#9DAECB",
          400: "#6C82AB",
          500: "#41598A",
          600: "#274070",
          700: "#152C55",
          800: "#0B2144",
          900: "#071B3A",
          950: "#06142D",
        },
        brand: {
          red: "#ED101B",
          redDark: "#C20C15",
          light: "#F4F6FA",
          white: "#FFFFFF",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 4px 24px -8px rgba(7, 27, 58, 0.18)",
        soft: "0 2px 12px -4px rgba(7, 27, 58, 0.12)",
        strong: "0 20px 45px -20px rgba(7, 27, 58, 0.45)",
      },
      borderRadius: {
        xl: "0.9rem",
        "2xl": "1.25rem",
      },
      keyframes: {
        "fade-in": {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.4s ease-out both",
        shimmer: "shimmer 1.5s infinite",
      },
    },
  },
  plugins: [],
};

export default config;
