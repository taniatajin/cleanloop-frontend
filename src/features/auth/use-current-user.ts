"use client";

import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api-client";
import { authClient } from "@/lib/auth-client";
import type { AppUser } from "@/types";

export function useCurrentUser() {
  const session = authClient.useSession();
  const profileQuery = useQuery({
    queryKey: ["me"],
    enabled: Boolean(session.data?.user),
    queryFn: async () => (await apiGet<AppUser>("/users/me")).data,
  });

  return {
    session: session.data,
    isSessionPending: session.isPending,
    user: profileQuery.data,
    isLoading: session.isPending || profileQuery.isLoading,
    error: profileQuery.error,
    refetch: profileQuery.refetch,
  };
}
