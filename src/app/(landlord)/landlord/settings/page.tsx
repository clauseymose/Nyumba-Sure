"use client";

import { SectionHeader } from "@/components/shared/SectionHeader";
import { ThemeToggle }   from "@/components/ui/ThemeToggle";
import { useTheme }      from "next-themes";
import { useSession }    from "next-auth/react";
import { Sun, Moon, Monitor, Palette } from "lucide-react";

export default function LandlordSettingsPage() {
  const { theme } = useTheme();
  const { data: session } = useSession();

  return (
    <div className="max-w-xl space-y-6">
      <SectionHeader title="Settings" subtitle="Manage your preferences" />

      {/* Profile info */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100
        dark:border-gray-800 shadow-sm p-6 space-y-3">
        <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-sm">Account</h3>
        <div className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
          <p><span className="text-gray-400 dark:text-gray-500">Name: </span>{session?.user?.name ?? "—"}</p>
          <p><span className="text-gray-400 dark:text-gray-500">Email: </span>{session?.user?.email}</p>
          <p><span className="text-gray-400 dark:text-gray-500">Role: </span>{session?.user?.role}</p>
        </div>
      </div>

      {/* Appearance */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100
        dark:border-gray-800 shadow-sm p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Palette size={17} className="text-gray-500 dark:text-gray-400" />
          <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-sm">Appearance</h3>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Choose how Nyumba Sure looks to you. Select a theme below or let it follow your system settings.
        </p>

        <ThemeToggle variant="full" />

        <div className="grid grid-cols-3 gap-3 mt-2">
          {[
            { id: "light",  label: "Light",  icon: Sun,     bg: "bg-white border-gray-200",          text: "text-gray-900" },
            { id: "system", label: "System", icon: Monitor,  bg: "bg-gradient-to-br from-white to-gray-900 border-gray-400", text: "text-gray-600" },
            { id: "dark",   label: "Dark",   icon: Moon,    bg: "bg-gray-900 border-gray-700",         text: "text-gray-100" },
          ].map((opt) => {
            const Icon    = opt.icon;
            const isActive = theme === opt.id;
            return (
              <div
                key={opt.id}
                className={`rounded-xl border-2 p-3 flex flex-col items-center gap-2 cursor-default
                  ${opt.bg} ${isActive ? "ring-2 ring-blue-500 ring-offset-2 dark:ring-offset-gray-900" : ""}`}
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center
                  bg-gray-100/30 ${opt.text}`}>
                  <Icon size={16} />
                </div>
                <span className={`text-xs font-medium ${opt.text}`}>{opt.label}</span>
                {isActive && (
                  <span className="text-[10px] text-blue-500 font-semibold">Active</span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}