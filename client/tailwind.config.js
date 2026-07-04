/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      keyframes: {
        "slide-in": {
          "0%":   { transform: "translateX(100%)", opacity: "0" },
          "100%": { transform: "translateX(0)",    opacity: "1" },
        },
        "slide-up": {
          "0%":   { transform: "translateY(20px)", opacity: "0" },
          "100%": { transform: "translateY(0)",    opacity: "1" },
        },
        "fade-in": {
          "0%":   { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "scale-in": {
          "0%":   { transform: "scale(0.92)", opacity: "0" },
          "100%": { transform: "scale(1)",    opacity: "1" },
        },
        "card-enter": {
          "0%":   { transform: "translateY(16px) scale(0.97)", opacity: "0" },
          "100%": { transform: "translateY(0)   scale(1)",     opacity: "1" },
        },
        "row-enter": {
          "0%":   { opacity: "0", transform: "translateY(5px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "highlight-pulse": {
          "0%, 100%": { boxShadow: "inset 3px 0 0 #3b82f6" },
          "50%":       { boxShadow: "inset 3px 0 0 #60a5fa" },
        },
        shimmer: {
          "0%":   { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition:  "200% 0" },
        },
        "toast-in": {
          "0%":   { transform: "translateY(-16px) scale(0.95)", opacity: "0" },
          "100%": { transform: "translateY(0)     scale(1)",    opacity: "1" },
        },
        "toast-out": {
          "0%":   { transform: "translateY(0) scale(1)",       opacity: "1" },
          "100%": { transform: "translateY(-12px) scale(0.95)", opacity: "0" },
        },
        spin: {
          "0%":   { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
        "spin-slow": {
          "0%":   { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
        pulse: {
          "0%, 100%": { opacity: "1" },
          "50%":       { opacity: "0.4" },
        },
        bounce: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%":       { transform: "translateY(-6px)" },
        },
      },
      animation: {
        "slide-in":   "slide-in 0.25s ease-out",
        "slide-up":   "slide-up 0.3s ease-out",
        "fade-in":    "fade-in  0.25s ease-out",
        "scale-in":   "scale-in 0.2s ease-out",
        "card-enter": "card-enter 0.35s ease-out forwards",
        "row-enter":  "row-enter 0.18s ease-out both",
        "highlight-pulse": "highlight-pulse 1.5s ease-in-out infinite",
        shimmer:      "shimmer 1.6s infinite linear",
        "toast-in":   "toast-in  0.3s ease-out",
        "toast-out":  "toast-out 0.25s ease-in forwards",
        "spin-slow":  "spin-slow 2s linear infinite",
        pulse:        "pulse 1.8s ease-in-out infinite",
        bounce:       "bounce 1s ease-in-out infinite",
      },
      backgroundSize: {
        "200%": "200% 100%",
      },
    },
  },
  plugins: [],
}
