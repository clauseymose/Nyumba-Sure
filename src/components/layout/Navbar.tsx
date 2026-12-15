"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { Building2, LogOut, Menu, X } from "lucide-react";
import { useState } from "react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

export function Navbar() {
  const { data: session } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-40 bg-white dark:bg-gray-900
      border-b border-gray-200 dark:border-gray-800 shadow-sm
      transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 font-bold text-blue-600 text-lg">
            <Building2 size={24} />
            <span className="dark:text-blue-400">Nyumba Sure</span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-3">
            <ThemeToggle variant="icon" />

            {session ? (
              <>
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {session.user.name ?? session.user.email}
                </span>
                <button
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="flex items-center gap-1.5 text-sm text-gray-600 dark:text-gray-400
                    hover:text-red-600 dark:hover:text-red-400 transition-colors"
                >
                  <LogOut size={16} />
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-sm text-gray-600 dark:text-gray-400
                    hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  className="bg-blue-600 text-white text-sm px-4 py-2 rounded-xl
                    hover:bg-blue-700 transition-colors"
                >
                  List property
                </Link>
              </>
            )}
          </div>

          {/* Mobile: theme toggle + hamburger */}
          <div className="md:hidden flex items-center gap-2">
            <ThemeToggle variant="icon" />
            <button
              className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800
                text-gray-600 dark:text-gray-400 transition-colors"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="Toggle menu"
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-gray-200 dark:border-gray-800
          bg-white dark:bg-gray-900 px-4 py-3 space-y-2 transition-colors">
          {session ? (
            <>
              <p className="text-sm text-gray-500 dark:text-gray-400 py-1">
                {session.user.name ?? session.user.email}
              </p>
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="w-full text-left text-sm text-red-600 dark:text-red-400 py-2"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="block text-sm py-2 text-gray-700 dark:text-gray-300"
                onClick={() => setMenuOpen(false)}
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className="block text-sm py-2 text-blue-600 dark:text-blue-400"
                onClick={() => setMenuOpen(false)}
              >
                List property
              </Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}