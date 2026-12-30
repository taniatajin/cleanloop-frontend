"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ClipboardList, PackageCheck, Recycle } from "lucide-react";
import { apiGet } from "@/lib/api-client";
import { formatDate, REQUEST_STATUS_LABELS } from "@/lib/constants";
import type { CollectionRequest } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { StatCard } from "@/features/dashboard/use-stat-card";

type OperatorDashboard = {
  statusCounts: Record<string, number>;
  recentRequests: CollectionRequest[];
  recyclingByStatus: Array<{ _id: string; count: number; recyclable: number; nonRecyclable: number }>;
};

export default function OperatorDashboardPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["operator-dashboard"],
    queryFn: async () => (await apiGet<OperatorDashboard>("/operator/dashboard")).data,
  });

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load your dashboard</AlertTitle>
        <AlertDescription>{(error as Error).message}</AlertDescription>
      </Alert>
    );
  }

  const counts = data?.statusCounts ?? {};
  const processing = data?.recyclingByStatus.find((row) => row._id === "PENDING");

  return (
    <>
      <PageHeader
        title="Operator dashboard"
        description="Your assigned pickups and recycling work."
        actions={
          <Button asChild>
            <Link href="/operator/requests">View assigned requests</Link>
          </Button>
        }
      />

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <Skeleton key={item} className="h-28 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="To schedule"
            value={counts.APPROVED ?? 0}
            hint="Approved and waiting for a pickup time"
            icon={ClipboardList}
          />
          <StatCard label="Scheduled" value={counts.SCHEDULED ?? 0} hint="Pickups to collect" icon={ClipboardList} />
          <StatCard
            label="Awaiting payment"
            value={counts.AWAITING_PAYMENT ?? 0}
            hint="Waiting for the customer to pay"
            icon={PackageCheck}
          />
          <StatCard
            label="Pending recycling records"
            value={processing?.count ?? 0}
            hint={`${(processing?.recyclable ?? 0).toFixed(2)} kg recyclable so far`}
            icon={Recycle}
          />
        </div>
      )}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <CardTitle>Recent assignments</CardTitle>
          <Button asChild variant="ghost" size="sm">
            <Link href="/operator/requests">View all</Link>
          </Button>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex flex-col gap-3">
              {[1, 2, 3].map((item) => (
                <Skeleton key={item} className="h-12 w-full" />
              ))}
            </div>
          ) : !data?.recentRequests?.length ? (
            <EmptyState
              title="No assignments yet"
              description="When an admin assigns a pickup to you, it will show up here."
            />
          ) : (
            <ul className="flex flex-col divide-y">
              {data.recentRequests.map((request) => (
                <li key={request._id} className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center">
                  <div className="flex flex-col gap-1">
                    <Link href={`/operator/requests/${request._id}`} className="font-medium hover:underline">
                      {request.requestNumber}
                    </Link>
                    <span className="text-xs text-muted-foreground">
                      {request.items.map((item) => item.categoryNameSnapshot).join(", ")} ·{" "}
                      {formatDate(request.createdAt)}
                    </span>
                  </div>
                  <StatusBadge status={request.requestStatus} />
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        {["COLLECTED", "PAID", "COMPLETED"].map((status) => (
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
