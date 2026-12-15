"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import * as Icons from "lucide-react";
import { LucideIcon } from "lucide-react";

interface NavItem {
  label: string;
  href:  string;
  icon:  string;
}

export function MobileNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname();

  return (
    <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40
      bg-white dark:bg-gray-900
      border-t border-gray-200 dark:border-gray-800
      flex items-center justify-around px-2 py-2 safe-area-pb
      transition-colors duration-200">
      {items.map((item) => {
        const Icon   = (Icons as any)[item.icon] as LucideIcon;
        const active = pathname === item.href || pathname.startsWith(item.href + "/");

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl text-xs
              transition-colors duration-150
              ${active
                ? "text-blue-600 dark:text-blue-400"
                : "text-gray-500 dark:text-gray-500 hover:text-gray-800 dark:hover:text-gray-200"
              }`}
          >
            {Icon && <Icon size={20} />}
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}