"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Bell, LogOut, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Logo } from "@/components/shared/logo";
import { useCurrentUser } from "@/features/auth/use-current-user";
import { authClient, signOutAndReload } from "@/lib/auth-client";
import { ROLE_HOME, type Role } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api-client";

export type NavItem = { href: string; label: string };

export function DashboardShell({
  role,
  nav,
  children,
}: {
  role: Role;
  nav: NavItem[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { session, isSessionPending, user, isLoading, error } = useCurrentUser();

  const notificationsQuery = useQuery({
    queryKey: ["notifications", "unread"],
    enabled: Boolean(user),
    queryFn: async () =>
      (await apiGet<{ unreadCount: number }>("/notifications/my")).data.unreadCount,
    refetchInterval: 60_000,
  });

  useEffect(() => {
    if (isSessionPending || isLoading) return;
    if (!session?.user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    if (error) return;
    if (user && user.role !== role) {
      router.replace(user.role === "ADMIN" ? "/unauthorized" : ROLE_HOME[user.role]);
    }
  }, [session, isSessionPending, user, isLoading, error, role, router, pathname]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  if (isSessionPending || isLoading) {
    return (
      <div className="flex min-h-svh items-center justify-center">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Spinner />
          Loading your workspace…
        </div>
      </div>
    );
  }

  if (!session?.user || !user || user.role !== role) {
    return (
      <div className="flex min-h-svh flex-col items-center justify-center gap-4 px-4 text-center">
        <p className="font-medium">You need a {role.toLowerCase()} account to view this page.</p>
        <div className="flex gap-2">
          <Button asChild>
            <Link href="/login">Sign in</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/">Go home</Link>
          </Button>
        </div>
      </div>
    );
  }

  const initials = user.name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="flex min-h-svh bg-background">
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-sidebar text-sidebar-foreground transition-transform md:static md:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-16 items-center justify-between px-4">
          <Logo href={ROLE_HOME[role]} inverted />
          <Button
            variant="ghost"
            size="icon"
            className="text-sidebar-foreground hover:bg-sidebar-accent md:hidden"
            aria-label="Close sidebar"
            onClick={() => setOpen(false)}
          >
            <X />
          </Button>
        </div>
        <div className="px-4 pb-2 text-xs font-medium uppercase tracking-wider text-sidebar-foreground/60">
          {role} workspace
        </div>
        <nav className="flex flex-1 flex-col gap-1 px-3 py-2" aria-label="Dashboard">
          {nav.map((item) => {
            const active = pathname === item.href || (item.href !== ROLE_HOME[role] && pathname.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                  active && "bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary hover:text-sidebar-primary-foreground"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-sidebar-border p-4">
          <div className="flex items-center gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sidebar-accent text-sm font-semibold">
              {initials || "U"}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{user.name}</p>
              <p className="truncate text-xs text-sidebar-foreground/60">{user.email}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            className="mt-3 w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            onClick={() => signOutAndReload()}
          >
            <LogOut data-icon="inline-start" />
            Sign out
          </Button>
        </div>
      </aside>

      {open ? (
        <button
          type="button"
          aria-label="Close sidebar overlay"
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
          onClick={() => setOpen(false)}
        />
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b bg-background/90 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              aria-label="Open sidebar"
              onClick={() => setOpen(true)}
            >
              <Menu />
            </Button>
            <span className="text-sm text-muted-foreground md:hidden">CleanLoop</span>
            <span className="hidden text-sm text-muted-foreground md:inline">
              Signed in as <span className="font-medium text-foreground">{user.name}</span>
            </span>
          </div>
          <div className="flex items-center gap-1">
            {role === "CUSTOMER" ? (
              <Button asChild variant="ghost" size="icon" aria-label="Notifications">
                <Link href="/dashboard/notifications" className="relative">
                  <Bell />
                  {(notificationsQuery.data ?? 0) > 0 ? (
                    <span className="absolute right-1 top-1 size-2 rounded-full bg-brand-leaf" aria-hidden="true" />
                  ) : null}
                </Link>
              </Button>
            ) : null}
            <Button variant="ghost" size="sm" onClick={() => authClient.signOut().then(() => signOutAndReload())}>
              <LogOut data-icon="inline-start" />
              <span className="hidden sm:inline">Sign out</span>
            </Button>
          </div>
        </header>
        <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
          {children}
        </main>
      </div>
    </div>
  );
}
