"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Users, Wallet, Weight, Recycle } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { apiGet } from "@/lib/api-client";
import { formatDate, formatTaka, REQUEST_STATUS_LABELS } from "@/lib/constants";
import type { CollectionRequest } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { StatCard } from "@/features/dashboard/use-stat-card";

type AdminDashboard = {
  requestCounts: Record<string, number>;
  userCounts: Record<string, number>;
  totalRevenue: number;
  paidPayments: number;
  totalRecyclableKg: number;
  totalNonRecyclableKg: number;
  totalCollectedKg: number;
  recentRequests: CollectionRequest[];
};

type Analytics = {
  monthlyRequests: Array<{ _id: { year: number; month: number }; requests: number; estimatedFee: number }>;
  categoryWeights: Array<{ _id: string; recyclable: number; nonRecyclable: number }>;
  topOperators: Array<{ _id: string; revenue: number; collections: number }>;
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default function AdminDashboardPage() {
  const dashboardQuery = useQuery({
    queryKey: ["admin-dashboard"],
    queryFn: async () => (await apiGet<AdminDashboard>("/admin/dashboard")).data,
  });

  const analyticsQuery = useQuery({
    queryKey: ["admin-analytics"],
    queryFn: async () => (await apiGet<Analytics>("/admin/analytics")).data,
  });

  if (dashboardQuery.error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load the dashboard</AlertTitle>
        <AlertDescription>{(dashboardQuery.error as Error).message}</AlertDescription>
      </Alert>
    );
  }

  const data = dashboardQuery.data;
  const counts = data?.requestCounts ?? {};
  const totalUsers = Object.values(data?.userCounts ?? {}).reduce((sum, value) => sum + value, 0);

  const monthly = (analyticsQuery.data?.monthlyRequests ?? []).map((row) => ({
    month: MONTHS[row._id.month - 1] ?? String(row._id.month),
    requests: row.requests,
    estimatedFee: row.estimatedFee,
  }));

  return (
    <>
      <PageHeader
        title="Admin dashboard"
        description="Overview of requests, revenue, operators, and recycling."
        actions={
          <Button asChild>
            <Link href="/admin/requests">Manage requests</Link>
          </Button>
        }
      />

      {dashboardQuery.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <Skeleton key={item} className="h-28 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Total requests"
            value={Object.values(counts).reduce((sum, value) => sum + value, 0)}
            hint={`${counts.REQUESTED ?? 0} waiting for approval`}
            icon={Recycle}
          />
          <StatCard
            label="Revenue"
            value={formatTaka(data?.totalRevenue)}
            hint={`${data?.paidPayments ?? 0} verified payments`}
            icon={Wallet}
          />
          <StatCard label="Active users" value={totalUsers} hint={`${data?.userCounts?.OPERATOR ?? 0} operators`} icon={Users} />
          <StatCard
            label="Collected weight"
            value={`${(data?.totalCollectedKg ?? 0).toFixed(1)} kg`}
            hint={`${(data?.totalRecyclableKg ?? 0).toFixed(1)} kg recycled`}
            icon={Weight}
          />
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Requests per month</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            {analyticsQuery.isLoading ? (
              <Skeleton className="h-full w-full rounded-xl" />
            ) : monthly.length === 0 ? (
              <p className="text-sm text-muted-foreground">No request data for the last six months.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthly} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      background: "var(--popover)",
                      color: "var(--popover-foreground)",
                      border: "1px solid var(--border)",
                      borderRadius: 12,
                    }}
                  />
                  <Bar dataKey="requests" fill="var(--chart-2)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recycled weight by category</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            {analyticsQuery.isLoading ? (
              <Skeleton className="h-full w-full rounded-xl" />
            ) : (analyticsQuery.data?.categoryWeights.length ?? 0) === 0 ? (
              <p className="text-sm text-muted-foreground">No recycling records yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  layout="vertical"
                  data={(analyticsQuery.data?.categoryWeights ?? []).slice(0, 8)}
                  margin={{ top: 8, right: 16, left: 8, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--border)" />
                  <XAxis type="number" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                  <YAxis
                    type="category"
                    dataKey="_id"
                    width={110}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "var(--popover)",
                      color: "var(--popover-foreground)",
                      border: "1px solid var(--border)",
                      borderRadius: 12,
                    }}
                  />
                  <Bar dataKey="recyclable" name="Recyclable kg" fill="var(--chart-2)" radius={[0, 6, 6, 0]} />
                  <Bar dataKey="nonRecyclable" name="Non-recyclable kg" fill="var(--chart-4)" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent requests</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Request</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Open</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(data?.recentRequests ?? []).map((request) => (
                <TableRow key={request._id}>
                  <TableCell className="font-medium">{request.requestNumber}</TableCell>
                  <TableCell>{formatDate(request.createdAt)}</TableCell>
                  <TableCell>{formatTaka(request.finalFee ?? request.estimatedFee)}</TableCell>
                  <TableCell>
                    <StatusBadge status={request.requestStatus} />
                  </TableCell>
                  <TableCell className="text-right">
                    <Button asChild size="sm" variant="outline">
                      <Link href={`/admin/requests/${request._id}`}>Open</Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        {["REQUESTED", "AWAITING_PAYMENT", "COMPLETED"].map((status) => (
          <Card key={status}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {REQUEST_STATUS_LABELS[status]}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-semibold">{counts[status] ?? 0}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}
