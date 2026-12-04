import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        vanna: {
          ink: "#111111",
          mist: "#f5f5f5",
          steel: "#4b4b4b",
          lime: "#c8f135",
          ember: "#e10600",
        },
      },
      fontFamily: {
        display: ["var(--font-body)", "Inter", "sans-serif"],
        sans: ["var(--font-body)", "Inter", "sans-serif"],
      },
    },
  },
  plugins: [],
} satisfies Config;
