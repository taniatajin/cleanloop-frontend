import { DashboardShell, type NavItem } from "@/components/layout/dashboard-shell";

const nav: NavItem[] = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/request-pickup", label: "Request pickup" },
  { href: "/dashboard/requests", label: "My requests" },
  { href: "/dashboard/payments", label: "Payments" },
  { href: "/dashboard/notifications", label: "Notifications" },
  { href: "/dashboard/profile", label: "Profile" },
];

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardShell role="CUSTOMER" nav={nav}>
      {children}
    </DashboardShell>
  );
}
