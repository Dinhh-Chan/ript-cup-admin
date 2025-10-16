export function formatDateTime(date: string | number | Date) {
  const d = new Date(date)
  return new Intl.DateTimeFormat("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(d)
}

export const isBrowser = typeof window !== "undefined"


