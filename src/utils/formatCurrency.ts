export function formatCurrency(
  amount: number,
  currency = "KES",
  locale = "en-KE"
): string {
  return new Intl.NumberFormat(locale, {
    style:    "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatPrice(amount: number): string {
  return `KSh ${amount.toLocaleString("en-KE")}`;
}