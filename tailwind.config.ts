import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./client/index.html", "./client/src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        card: {
          DEFAULT: "var(--card)",
          foreground: "var(--card-foreground)",
        },
        popover: {
          DEFAULT: "var(--popover)",
          foreground: "var(--popover-foreground)",
        },
        primary: {
          DEFAULT: "var(--primary)",
          foreground: "var(--primary-foreground)",
        },
        secondary: {
          DEFAULT: "var(--secondary)",
          foreground: "var(--secondary-foreground)",
        },
        muted: {
          DEFAULT: "var(--muted)",
          foreground: "var(--muted-foreground)",
        },
        accent: {
          DEFAULT: "var(--accent)",
          foreground: "var(--accent-foreground)",
        },
        destructive: {
          DEFAULT: "var(--destructive)",
          foreground: "var(--destructive-foreground)",
        },
        border: "var(--border)",
        input: "var(--input)",
        ring: "var(--ring)",
        chart: {
          "1": "var(--chart-1)",
          "2": "var(--chart-2)",
          "3": "var(--chart-3)",
          "4": "var(--chart-4)",
          "5": "var(--chart-5)",
        },
        sidebar: {
          DEFAULT: "var(--sidebar-background)",
          foreground: "var(--sidebar-foreground)",
          primary: "var(--sidebar-primary)",
          "primary-foreground": "var(--sidebar-primary-foreground)",
          accent: "var(--sidebar-accent)",
          "accent-foreground": "var(--sidebar-accent-foreground)",
          border: "var(--sidebar-border)",
          ring: "var(--sidebar-ring)",
        },
        // Retro Gaming Color Palette
        "neon-orange": "var(--neon-orange)",
        "electric-blue": "var(--electric-blue)",
        "neon-green": "var(--neon-green)",
        "cyber-purple": "var(--cyber-purple)",
        "dark-navy": "var(--dark-navy)",
        "space-gray": "var(--space-gray)",
      },
      fontFamily: {
        sans: ["var(--font-sans)"],
        serif: ["var(--font-serif)"],
        mono: ["var(--font-mono)"],
        orbitron: ["var(--font-orbitron)"],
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
        // Retro Gaming Animations
        glow: {
          "0%": {
            boxShadow: "0 0 5px var(--neon-orange), 0 0 10px var(--neon-orange), 0 0 15px var(--neon-orange)",
          },
          "100%": {
            boxShadow: "0 0 10px var(--neon-orange), 0 0 20px var(--neon-orange), 0 0 30px var(--neon-orange)",
          },
        },
        float: {
          "0%, 100%": {
            transform: "translateY(0px)",
          },
          "50%": {
            transform: "translateY(-10px)",
          },
        },
        "pulse-neon": {
          "0%, 100%": {
            textShadow: "0 0 5px currentColor, 0 0 10px currentColor",
          },
          "50%": {
            textShadow: "0 0 10px currentColor, 0 0 20px currentColor, 0 0 30px currentColor",
          },
        },
        "ping-pong": {
          "0%, 100%": {
            transform: "translateX(0) rotate(0deg)",
          },
          "25%": {
            transform: "translateX(10px) rotate(90deg)",
          },
          "50%": {
            transform: "translateX(-10px) rotate(180deg)",
          },
          "75%": {
            transform: "translateX(5px) rotate(270deg)",
          },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        // Retro Gaming Animations
        glow: "glow 2s ease-in-out infinite alternate",
        float: "float 3s ease-in-out infinite",
        "pulse-neon": "pulse-neon 1.5s ease-in-out infinite",
        "ping-pong": "ping-pong 1s ease-in-out infinite",
      },
      boxShadow: {
        neon: "0 0 20px rgba(0, 212, 255, 0.5)",
        "neon-orange": "0 0 20px rgba(255, 107, 53, 0.5)",
        "neon-green": "0 0 20px rgba(57, 255, 20, 0.5)",
        "cyber-purple": "0 0 20px rgba(157, 78, 221, 0.5)",
      },
      backgroundImage: {
        "gradient-retro": "linear-gradient(135deg, var(--dark-navy) 0%, var(--space-gray) 100%)",
        "gradient-neon": "linear-gradient(45deg, var(--neon-orange), var(--electric-blue), var(--neon-green))",
      },
    },
  },
  plugins: [require("tailwindcss-animate"), require("@tailwindcss/typography")],
} satisfies Config;
