"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import * as Icons from "lucide-react";
import { LucideIcon, LogOut } from "lucide-react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

interface NavItem {
  label: string;
  href:  string;
  icon:  string;
}

interface SidebarProps {
  items: NavItem[];
  title?: string;
}

export function Sidebar({ items, title }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:flex flex-col w-64 min-h-screen
      bg-white dark:bg-gray-900
      border-r border-gray-200 dark:border-gray-800
      pt-6 pb-6 transition-colors duration-200">

      {title && (
        <div className="px-6 mb-6">
          <p className="text-xs font-semibold text-gray-400 dark:text-gray-500
            uppercase tracking-wider">
            {title}
          </p>
        </div>
      )}

      <nav className="flex-1 px-3 space-y-1">
        {items.map((item) => {
          const Icon   = (Icons as any)[item.icon] as LucideIcon;
          const active = pathname === item.href || pathname.startsWith(item.href + "/");

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium
                transition-all duration-150
                ${active
                  ? "bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-400"
                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-100"
                }`}
            >
              {Icon && <Icon size={18} />}
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Bottom: theme toggle + sign out */}
      <div className="px-3 space-y-2 pt-4 border-t border-gray-100 dark:border-gray-800 mt-4">
        <div className="px-3 py-2">
          <ThemeToggle variant="full" className="w-full" />
        </div>
        <button
          onClick={() => signOut({ callbackUrl: "/" })}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium
            text-gray-600 dark:text-gray-400
            hover:bg-red-50 dark:hover:bg-red-950
            hover:text-red-600 dark:hover:text-red-400
            transition-colors duration-150"
        >
          <LogOut size={18} />
          Sign out
        </button>
      </div>
    </aside>
  );
}