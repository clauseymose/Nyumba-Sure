interface BadgeProps {
  label:    string;
  variant?: "default" | "success" | "warning" | "danger" | "info";
  size?:    "sm" | "md";
}

export function Badge({ label, variant = "default", size = "sm" }: BadgeProps) {
  const variants = {
    default: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
    success: "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400",
    warning: "bg-yellow-100 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-400",
    danger:  "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400",
    info:    "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-400",
  };
  const sizes = {
    sm: "px-2 py-0.5 text-xs",
    md: "px-3 py-1 text-sm",
  };

  return (
    <span className={`inline-flex items-center font-medium rounded-full capitalize
      ${variants[variant]} ${sizes[size]}`}>
      {label}
    </span>
  );
}