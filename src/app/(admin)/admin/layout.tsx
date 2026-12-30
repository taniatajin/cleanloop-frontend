import { DashboardShell, type NavItem } from "@/components/layout/dashboard-shell";

const nav: NavItem[] = [
  { href: "/admin/dashboard", label: "Overview" },
  { href: "/admin/requests", label: "Requests" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/operators", label: "Operators" },
  { href: "/admin/areas", label: "Service areas" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardShell role="ADMIN" nav={nav}>
      {children}
    </DashboardShell>
  );
}
