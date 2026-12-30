import Link from "next/link";
import { Logo } from "@/components/shared/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col bg-[radial-gradient(circle_at_top,#d8f3dc_0%,transparent_55%)] dark:bg-[radial-gradient(circle_at_top,#1f4a39_0%,transparent_55%)]">
      <header className="flex h-16 items-center px-4 sm:px-8">
        <Logo />
      </header>
      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">{children}</div>
      </main>
      <footer className="px-4 py-5 text-center text-xs text-muted-foreground">
        <Link href="/" className="hover:text-foreground">
          ← Back to CleanLoop
        </Link>
      </footer>
    </div>
  );
}
