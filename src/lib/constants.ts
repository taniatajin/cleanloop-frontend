export const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "CleanLoop";

export const ROLE_HOME = {
  CUSTOMER: "/dashboard",
  OPERATOR: "/operator/dashboard",
  ADMIN: "/admin/dashboard",
} as const;

export type Role = keyof typeof ROLE_HOME;

export const REQUEST_STATUS_LABELS: Record<string, string> = {
  REQUESTED: "Requested",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  SCHEDULED: "Scheduled",
  COLLECTED: "Collected",
  AWAITING_PAYMENT: "Awaiting payment",
  PAID: "Paid",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

export const PAYMENT_STATUS_LABELS: Record<string, string> = {
  UNPAID: "Unpaid",
  PENDING: "Pending",
  PAID: "Paid",
  FAILED: "Failed",
};

export const TIME_SLOT_LABELS: Record<string, string> = {
  MORNING: "Morning (8am - 12pm)",
  AFTERNOON: "Afternoon (12pm - 4pm)",
  EVENING: "Evening (4pm - 8pm)",
};

export const PAYMENT_STATUS_TEXT: Record<string, string> = {
  INITIATED: "Initiated",
  PENDING: "Pending",
  PAID: "Paid",
  FAILED: "Failed",
  CANCELLED: "Cancelled",
};

export function formatTaka(amount: number | null | undefined) {
  const value = typeof amount === "number" ? amount : 0;
  return `৳${value.toFixed(2)}`;
}

export function formatDate(value: string | Date | null | undefined) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export function formatDateTime(value: string | Date | null | undefined) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
