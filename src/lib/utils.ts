// =============================================================
// ✅ Utility Helper: cn()
// Combines Tailwind class names safely with clsx + tailwind-merge
// =============================================================

// Import both libraries
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merge class names conditionally and intelligently.
 * Example:
 *  cn("p-4", isActive && "bg-cyan-500", "text-white")
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(...inputs));
}
