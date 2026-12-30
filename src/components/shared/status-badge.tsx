import { Badge } from "@/components/ui/badge";
import { PAYMENT_STATUS_LABELS, REQUEST_STATUS_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";

const TONE: Record<string, string> = {
  REQUESTED: "bg-secondary text-secondary-foreground",
  APPROVED: "bg-accent text-accent-foreground",
  SCHEDULED: "bg-accent text-accent-foreground",
  COLLECTED: "bg-accent text-accent-foreground",
  AWAITING_PAYMENT: "bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-100",
  PAID: "bg-emerald-100 text-emerald-900 dark:bg-emerald-500/20 dark:text-emerald-100",
  COMPLETED: "bg-primary text-primary-foreground",
  REJECTED: "bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-100",
  CANCELLED: "bg-muted text-muted-foreground",
  UNPAID: "bg-muted text-muted-foreground",
  PENDING: "bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-100",
  FAILED: "bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-100",
  PROCESSED: "bg-emerald-100 text-emerald-900 dark:bg-emerald-500/20 dark:text-emerald-100",
  ACTIVE: "bg-emerald-100 text-emerald-900 dark:bg-emerald-500/20 dark:text-emerald-100",
  INACTIVE: "bg-muted text-muted-foreground",
};

export function StatusBadge({
  status,
  kind = "request",
  className,
}: {
  status: string;
  kind?: "request" | "payment" | "generic";
  className?: string;
}) {
  const label =
    kind === "request"
      ? REQUEST_STATUS_LABELS[status] ?? status
      : kind === "payment"
        ? PAYMENT_STATUS_LABELS[status] ?? status
        : status.charAt(0) + status.slice(1).toLowerCase();

  return (
    <Badge variant="secondary" className={cn("border-transparent font-medium", TONE[status], className)}>
      {label}
    </Badge>
  );
}
