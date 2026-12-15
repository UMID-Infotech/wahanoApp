export const stamp = (date?: string | null) =>
  date
    ? new Date(date).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "Asia/Kolkata",
      })
    : "—";
export const select = "h-10 rounded-lg border bg-surface px-3 text-sm";
