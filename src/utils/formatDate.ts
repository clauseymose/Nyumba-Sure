export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat("en-KE", {
    day:   "numeric",
    month: "long",
    year:  "numeric",
  }).format(new Date(date));
}

export function formatDateShort(date: Date | string): string {
  return new Intl.DateTimeFormat("en-KE", {
    day:   "numeric",
    month: "short",
    year:  "numeric",
  }).format(new Date(date));
}

export function formatRelativeTime(date: Date | string): string {
  const diff = Date.now() - new Date(date).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7)  return `${days} days ago`;
  return formatDateShort(date);
}