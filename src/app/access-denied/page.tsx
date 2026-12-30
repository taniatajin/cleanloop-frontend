import Link from "next/link";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AccessDeniedPage() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4 px-4 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
        <Lock className="size-7" />
      </span>
      <h1 className="text-2xl font-semibold tracking-tight">Access denied</h1>
      <p className="max-w-md text-muted-foreground">
        Your account cannot open this page. If you think this is a mistake, contact CleanLoop support.
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        <Button asChild>
          <Link href="/redirect">Go to my dashboard</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/login">Sign in with another account</Link>
        </Button>
      </div>
    </div>
  );
}
