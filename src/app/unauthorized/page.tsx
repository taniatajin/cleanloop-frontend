import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4 px-4 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
        <ShieldAlert className="size-7" />
      </span>
      <h1 className="text-2xl font-semibold tracking-tight">You do not have access</h1>
      <p className="max-w-md text-muted-foreground">
        This area is for a different account role. Sign in with an account that has permission, or go
        back to your own dashboard.
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        <Button asChild>
          <Link href="/redirect">Go to my dashboard</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/">Go home</Link>
        </Button>
      </div>
    </div>
  );
}
