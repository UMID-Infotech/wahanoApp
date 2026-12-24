// apps/mobile/src/utils/nameUtils.ts

// "Test Customer" -> "TC". Same rule as the website driver header:
// first letter of each word, first two letters only, upper case.
export const getInitials = (name: string | null | undefined): string => {
  const initials = (name ?? "")
    .split(" ")
    .filter((part) => part.length > 0)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return initials || "DR";
};