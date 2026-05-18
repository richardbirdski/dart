import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#1a1a1a",
        paper: "#fbf8ee",
        accent: "#c0392b",
        secondary: "#2e6e8e",
      },
      fontFamily: {
        caveat: ["var(--font-caveat)", "cursive"],
        kalam: ["var(--font-kalam)", "cursive"],
        gloria: ["var(--font-gloria)", "cursive"],
        architects: ["var(--font-architects)", "cursive"],
      },
      keyframes: {
        bust: {
          "0%, 100%": { backgroundColor: "rgba(192, 57, 43, 0)" },
          "25%, 75%": { backgroundColor: "rgba(192, 57, 43, 0.35)" },
          "50%": { backgroundColor: "rgba(192, 57, 43, 0.55)" },
        },
        wiggle: {
          "0%, 100%": { transform: "rotate(-0.3deg)" },
          "50%": { transform: "rotate(0.3deg)" },
        },
      },
      animation: {
        bust: "bust 0.7s ease-in-out 2",
        wiggle: "wiggle 0.5s ease-in-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
