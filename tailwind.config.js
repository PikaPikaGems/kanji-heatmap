/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx,js,jsx}"],
  theme: {
    extend: {
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      colors: {
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        "neon-accent": "#2effff",
        // The level colors of the picked color set (src/level-colors.css).
        level: {
          mint: "rgb(var(--level-mint) / <alpha-value>)",
          green: "rgb(var(--level-green) / <alpha-value>)",
          "royal-blue": "rgb(var(--level-royal-blue) / <alpha-value>)",
          "sky-blue": "rgb(var(--level-sky-blue) / <alpha-value>)",
          violet: "rgb(var(--level-violet) / <alpha-value>)",
          pink: "rgb(var(--level-pink) / <alpha-value>)",
          rust: "rgb(var(--level-rust) / <alpha-value>)",
          gray: "rgb(var(--level-gray) / <alpha-value>)",
          "jlpt-n5": "rgb(var(--level-jlpt-n5) / <alpha-value>)",
          "jlpt-n4": "rgb(var(--level-jlpt-n4) / <alpha-value>)",
          "jlpt-n3": "rgb(var(--level-jlpt-n3) / <alpha-value>)",
          "jlpt-n2": "rgb(var(--level-jlpt-n2) / <alpha-value>)",
          "jlpt-n1": "rgb(var(--level-jlpt-n1) / <alpha-value>)",
          "jlpt-none": "rgb(var(--level-jlpt-none) / <alpha-value>)",
          "grade-1": "rgb(var(--level-grade-1) / <alpha-value>)",
          "grade-2": "rgb(var(--level-grade-2) / <alpha-value>)",
          "grade-3": "rgb(var(--level-grade-3) / <alpha-value>)",
          "grade-4": "rgb(var(--level-grade-4) / <alpha-value>)",
          "grade-5": "rgb(var(--level-grade-5) / <alpha-value>)",
          "grade-6": "rgb(var(--level-grade-6) / <alpha-value>)",
          "grade-9": "rgb(var(--level-grade-9) / <alpha-value>)",
          "grade-none": "rgb(var(--level-grade-none) / <alpha-value>)",
        },
      },
      keyframes: {
        "accordion-down": {
          from: {
            height: "0",
          },
          to: {
            height: "var(--radix-accordion-content-height)",
          },
        },
        "accordion-up": {
          from: {
            height: "var(--radix-accordion-content-height)",
          },
          to: {
            height: "0",
          },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
