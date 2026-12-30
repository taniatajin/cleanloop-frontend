import Link from "next/link";
import { Recycle } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({
  href = "/",
  inverted = false,
  className,
}: {
  href?: string;
  inverted?: boolean;
  className?: string;
}) {
  return (
    <Link href={href} className={cn("inline-flex items-center gap-2 font-semibold tracking-tight", className)}>
      <span
        className={cn(
          "inline-flex size-9 items-center justify-center rounded-xl shadow-sm",
          inverted ? "bg-brand-leaf text-[#082016]" : "bg-primary text-primary-foreground"
        )}
        aria-hidden="true"
      >
        <Recycle className="size-5" />
      </span>
      <span className={cn("text-lg", inverted ? "text-sidebar-foreground" : "text-foreground")}>
        Clean<span className="text-brand-leaf">Loop</span>
      </span>
    </Link>
  );
}
