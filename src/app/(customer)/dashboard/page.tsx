"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ClipboardList, Clock, Plus, ReceiptText, Wallet } from "lucide-react";
import { apiGet } from "@/lib/api-client";
import { formatDate, formatTaka, REQUEST_STATUS_LABELS } from "@/lib/constants";
import type { CollectionRequest } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { StatCard } from "@/features/dashboard/use-stat-card";
import { AiAssistantCard } from "@/features/ai-assistant/ai-assistant-card";

type CustomerDashboard = {
  totalRequests: number;
  statusCounts: Record<string, number>;
  totalPaidAmount: number;
  paidCount: number;
  recentRequests: CollectionRequest[];
};

export default function CustomerDashboardPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["customer-dashboard"],
    queryFn: async () => (await apiGet<CustomerDashboard>("/customer/dashboard")).data,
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

  return (
    <>
      <PageHeader
        title="Your dashboard"
        description="See your pickup requests, payments, and recycling progress."
        actions={
          <Button asChild>
            <Link href="/dashboard/request-pickup">
              <Plus data-icon="inline-start" />
              Request pickup
            </Link>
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
          <StatCard label="Total requests" value={data?.totalRequests ?? 0} icon={ClipboardList} />
          <StatCard
            label="In progress"
            value={(counts.REQUESTED ?? 0) + (counts.APPROVED ?? 0) + (counts.SCHEDULED ?? 0)}
            hint="Requested, approved, or scheduled"
            icon={Clock}
          />
          <StatCard
            label="Awaiting payment"
            value={counts.AWAITING_PAYMENT ?? 0}
            hint="Pay to finish your request"
            icon={Wallet}
          />
          <StatCard
            label="Total paid"
            value={formatTaka(data?.totalPaidAmount)}
            hint={`${data?.paidCount ?? 0} verified payments`}
            icon={ReceiptText}
          />
        </div>
      )}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <CardTitle>Recent requests</CardTitle>
          <Button asChild variant="ghost" size="sm">
            <Link href="/dashboard/requests">View all</Link>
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
              title="No requests yet"
              description="Book your first pickup and we will handle the rest."
              action={
                <Button asChild>
                  <Link href="/dashboard/request-pickup">Request pickup</Link>
                </Button>
              }
            />
          ) : (
            <ul className="flex flex-col divide-y">
              {data.recentRequests.map((request) => (
                <li key={request._id} className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center">
                  <div className="flex flex-col gap-1">
                    <Link
                      href={`/dashboard/requests/${request._id}`}
                      className="font-medium hover:underline"
                    >
                      {request.requestNumber}
                    </Link>
                    <span className="text-xs text-muted-foreground">
                      {request.items.map((item) => item.categoryNameSnapshot).join(", ")} ·{" "}
                      {formatDate(request.createdAt)}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium">
                      {formatTaka(request.finalFee ?? request.estimatedFee)}
                    </span>
                    <StatusBadge status={request.requestStatus} />
                  </div>
                </li>
              ))}
            </ul>
          )}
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

      <AiAssistantCard />
    </>
  );
}
