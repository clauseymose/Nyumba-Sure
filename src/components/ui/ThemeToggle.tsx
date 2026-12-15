"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Sun, Moon, Monitor } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface ThemeToggleProps {
  variant?: "icon" | "full";
  className?: string;
}

export function ThemeToggle({ variant = "icon", className = "" }: ThemeToggleProps) {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Avoid hydration mismatch — only render after mount
  useEffect(() => { setMounted(true); }, []);
  if (!mounted) return <div className="w-9 h-9" />;

  const isDark = resolvedTheme === "dark";

  if (variant === "icon") {
    return (
      <button
        onClick={() => setTheme(isDark ? "light" : "dark")}
        className={`relative w-9 h-9 flex items-center justify-center rounded-xl
          border border-gray-200 dark:border-gray-700
          bg-white dark:bg-gray-800
          hover:bg-gray-100 dark:hover:bg-gray-700
          text-gray-600 dark:text-gray-300
          transition-colors duration-200
          ${className}`}
        aria-label="Toggle dark mode"
        title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={isDark ? "moon" : "sun"}
            initial={{ rotate: -30, opacity: 0, scale: 0.7 }}
            animate={{ rotate: 0,   opacity: 1, scale: 1 }}
            exit={{    rotate:  30,  opacity: 0, scale: 0.7 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
          >
            {isDark ? <Moon size={16} /> : <Sun size={16} />}
          </motion.div>
        </AnimatePresence>
      </button>
    );
  }

  // Full variant — three-way toggle: Light / System / Dark
  const options = [
    { value: "light",  label: "Light",  icon: Sun     },
    { value: "system", label: "System", icon: Monitor  },
    { value: "dark",   label: "Dark",   icon: Moon     },
  ] as const;

  return (
    <div
      className={`flex items-center gap-1 p-1 rounded-xl
        bg-gray-100 dark:bg-gray-800
        border border-gray-200 dark:border-gray-700
        ${className}`}
    >
      {options.map((opt) => {
        const active = theme === opt.value;
        const Icon   = opt.icon;
        return (
          <button
            key={opt.value}
            onClick={() => setTheme(opt.value)}
            className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium
              transition-colors duration-150
              ${active
                ? "text-blue-600 dark:text-blue-400"
                : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
              }`}
            title={opt.label}
          >
            {active && (
              <motion.div
                layoutId="theme-pill"
                className="absolute inset-0 rounded-lg bg-white dark:bg-gray-700 shadow-sm"
                transition={{ type: "spring", bounce: 0.2, duration: 0.35 }}
              />
            )}
            <span className="relative z-10 flex items-center gap-1.5">
              <Icon size={13} />
              <span className="hidden sm:inline">{opt.label}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}