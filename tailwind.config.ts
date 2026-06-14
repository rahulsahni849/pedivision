import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        clinical: {
          50: "#f0f7ff",
          100: "#e0f0fe",
          200: "#bae0fd",
          300: "#7cc8fb",
          400: "#36a9f5",
          500: "#0c8ee6",
          600: "#0070c4",
          700: "#015a9f",
          800: "#064c83",
          900: "#0b406d",
        },
        success: "#22c55e",
        warning: "#f59e0b",
        danger: "#ef4444",
        stimulus: "#808080",
      },
    },
  },
  plugins: [require("@tailwindcss/forms")],
};

export default config;
