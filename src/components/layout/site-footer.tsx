import Link from "next/link";
import { Logo } from "@/components/shared/logo";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t bg-card">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3">
        <div className="flex flex-col gap-3">
          <Logo />
          <p className="max-w-xs text-sm text-muted-foreground">
            Smart waste collection and recycling for cleaner cities. Request a pickup, track it live,
            and see your impact.
          </p>
        </div>
        <div className="flex flex-col gap-2 text-sm">
          <p className="font-semibold">Explore</p>
          <Link className="text-muted-foreground hover:text-foreground" href="/services">
            Services
          </Link>
          <Link className="text-muted-foreground hover:text-foreground" href="/waste-categories">
            Waste categories
          </Link>
          <Link className="text-muted-foreground hover:text-foreground" href="/about">
            About us
          </Link>
          <Link className="text-muted-foreground hover:text-foreground" href="/contact">
            Contact
          </Link>
        </div>
        <div className="flex flex-col gap-2 text-sm">
          <p className="font-semibold">Account</p>
          <Link className="text-muted-foreground hover:text-foreground" href="/login">
            Sign in
          </Link>
          <Link className="text-muted-foreground hover:text-foreground" href="/register">
            Create account
          </Link>
          <Link className="text-muted-foreground hover:text-foreground" href="/dashboard">
            Customer dashboard
          </Link>
        </div>
      </div>
      <div className="border-t px-4 py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} CleanLoop. All rights reserved.
      </div>
    </footer>
  );
}
