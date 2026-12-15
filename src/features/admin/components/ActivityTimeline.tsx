import { motion } from "framer-motion";
import { formatRelativeTime } from "@/utils/formatDate";

interface ActivityItem {
  id:          string;
  action:      string;
  details:     string | null;
  performedAt: Date;
}

const ACTION_COLORS: Record<string, string> = {
  ADMIN_CREATED:    "bg-green-50  dark:bg-green-950  text-green-600  dark:text-green-400",
  ADMIN_UPDATED:    "bg-blue-50   dark:bg-blue-950   text-blue-600   dark:text-blue-400",
  ADMIN_DELETED:    "bg-red-50    dark:bg-red-950    text-red-600    dark:text-red-400",
  USER_SUSPENDED:   "bg-orange-50 dark:bg-orange-950 text-orange-600 dark:text-orange-400",
  USER_REACTIVATED: "bg-green-50  dark:bg-green-950  text-green-600  dark:text-green-400",
  PASSWORD_RESET:   "bg-purple-50 dark:bg-purple-950 text-purple-600 dark:text-purple-400",
  ROLE_CHANGED:     "bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400",
};

export function ActivityTimeline({ items }: { items: ActivityItem[] }) {
  if (items.length === 0) {
    return <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-8">No activity recorded yet</p>;
  }

  return (
    <div className="space-y-2">
      {items.map((item, i) => (
        <motion.div
          key={item.id}
          initial={{ opacity: 0, x: -6 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: Math.min(i * 0.02, 0.4) }}
          className="flex items-start justify-between gap-3 py-2.5 border-b
            border-gray-50 dark:border-gray-800 last:border-0"
        >
          <div className="flex items-start gap-3">
            <span className={`text-xs font-medium px-2 py-0.5 rounded-full flex-shrink-0 mt-0.5
              ${ACTION_COLORS[item.action] ?? "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400"}`}>
              {item.action.replace(/_/g, " ")}
            </span>
            <p className="text-sm text-gray-600 dark:text-gray-400">{item.details ?? "—"}</p>
          </div>
          <span className="text-xs text-gray-400 dark:text-gray-500 flex-shrink-0">
            {formatRelativeTime(item.performedAt)}
          </span>
        </motion.div>
      ))}
    </div>
  );
}