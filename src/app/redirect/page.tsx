"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Spinner } from "@/components/ui/spinner";
import { useCurrentUser } from "@/features/auth/use-current-user";
import { ROLE_HOME } from "@/lib/constants";

export default function RedirectPage() {
  const router = useRouter();
  const { session, isSessionPending, user, isLoading, error } = useCurrentUser();

  useEffect(() => {
    if (isSessionPending || isLoading) return;
    if (!session?.user) {
      router.replace("/login");
      return;
    }
    if (user) {
      router.replace(ROLE_HOME[user.role]);
    } else if (error) {
      router.replace("/login");
    }
  }, [session, isSessionPending, user, isLoading, error, router]);

  return (
    <div className="flex min-h-svh items-center justify-center gap-2 text-muted-foreground">
      <Spinner />
      Taking you to your dashboard…
    </div>
  );
}
