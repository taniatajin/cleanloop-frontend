import { DashboardShell, type NavItem } from "@/components/layout/dashboard-shell";

const nav: NavItem[] = [
  { href: "/operator/dashboard", label: "Overview" },
  { href: "/operator/requests", label: "Assigned requests" },
  { href: "/operator/recycling", label: "Recycling" },
];

export default function OperatorLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardShell role="OPERATOR" nav={nav}>
      {children}
    </DashboardShell>
  );
}
