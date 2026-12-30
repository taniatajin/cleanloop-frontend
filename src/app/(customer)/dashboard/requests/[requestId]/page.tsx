"use client";

import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { CreditCard, XCircle } from "lucide-react";
import { apiGet, apiPatch, apiPost } from "@/lib/api-client";
import { formatDateTime, formatTaka, TIME_SLOT_LABELS } from "@/lib/constants";
import type { CollectionRequest, ServiceArea } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";

export default function CustomerRequestDetailPage() {
  const params = useParams<{ requestId: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const requestId = params.requestId;

  const { data: request, isLoading, error } = useQuery({
    queryKey: ["request", requestId],
    queryFn: async () => (await apiGet<CollectionRequest>(`/requests/${requestId}`)).data,
  });

  const areasQuery = useQuery({
    queryKey: ["service-areas", "public"],
    queryFn: async () => (await apiGet<ServiceArea[]>("/service-areas")).data,
  });

  const cancelMutation = useMutation({
    mutationFn: async () => apiPatch<CollectionRequest>(`/requests/${requestId}/cancel`),
    onSuccess: () => {
      toast.success("Request cancelled");
      queryClient.invalidateQueries({ queryKey: ["request", requestId] });
      queryClient.invalidateQueries({ queryKey: ["requests"] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const payMutation = useMutation({
    mutationFn: async () =>
      (await apiPost<{ redirectUrl: string }>(`/payments/requests/${requestId}/initiate`)).data,
    onSuccess: (data) => {
      if (data.redirectUrl) {
        window.location.href = data.redirectUrl;
      }
    },
    onError: (err: Error) => toast.error(err.message),
  });

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-48 w-full rounded-xl" />
      </div>
    );
  }

  if (error || !request) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load this request</AlertTitle>
        <AlertDescription>{error ? (error as Error).message : "Request not found."}</AlertDescription>
      </Alert>
    );
  }

  const area = areasQuery.data?.find((entry) => entry._id === request.serviceAreaId);
  const canCancel = ["REQUESTED", "APPROVED"].includes(request.requestStatus);
  const canPay = request.requestStatus === "AWAITING_PAYMENT";

  return (
    <>
      <PageHeader
        title={request.requestNumber}
        description={`Submitted on ${formatDateTime(request.createdAt)}`}
        actions={
          <>
            <Button asChild variant="outline">
              <Link href="/dashboard/requests">Back to requests</Link>
            </Button>
            {canCancel ? (
              <Button
                variant="outline"
                onClick={() => cancelMutation.mutate()}
                disabled={cancelMutation.isPending}
              >
                <XCircle data-icon="inline-start" />
                Cancel request
              </Button>
            ) : null}
            {canPay ? (
              <Button onClick={() => payMutation.mutate()} disabled={payMutation.isPending}>
                <CreditCard data-icon="inline-start" />
                {payMutation.isPending ? "Opening payment…" : `Pay ${formatTaka(request.finalFee ?? 0)}`}
              </Button>
            ) : null}
          </>
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <StatusBadge status={request.requestStatus} />
        <StatusBadge status={request.paymentStatus} kind="payment" />
        {request.rejectionReason ? (
          <span className="text-sm text-destructive">Reason: {request.rejectionReason}</span>
        ) : null}
      </div>

      {request.requestStatus === "AWAITING_PAYMENT" ? (
        <Alert>
          <AlertTitle>Payment is due</AlertTitle>
          <AlertDescription>
            The collection is complete. Pay {formatTaka(request.finalFee ?? 0)} to finish your request.
          </AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Collected items</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Category</TableHead>
                  <TableHead>Estimated</TableHead>
                  <TableHead>Actual</TableHead>
                  <TableHead>Unit price</TableHead>
                  <TableHead className="text-right">Line total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {request.items.map((item, index) => {
                  const weight = item.actualWeightKg ?? 0;
                  return (
                    <TableRow key={`${item.categoryId}-${index}`}>
                      <TableCell className="font-medium">{item.categoryNameSnapshot}</TableCell>
                      <TableCell>{item.estimatedWeightKg} kg</TableCell>
                      <TableCell>{item.actualWeightKg !== undefined ? `${weight} kg` : "-"}</TableCell>
                      <TableCell>{formatTaka(item.unitPriceSnapshot)}/kg</TableCell>
                      <TableCell className="text-right">
                        {item.actualWeightKg !== undefined
                          ? formatTaka(weight * item.unitPriceSnapshot)
                          : "-"}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Pickup</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 text-sm">
            <div>
              <p className="text-muted-foreground">Address</p>
              <p className="font-medium">{request.pickup.address}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Service area</p>
              <p className="font-medium">{area ? `${area.name}, ${area.city}` : "-"}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Preferred date</p>
              <p className="font-medium">
                {formatDateTime(request.pickup.preferredDate)} ·{" "}
                {TIME_SLOT_LABELS[request.pickup.preferredTimeSlot]}
              </p>
            </div>
            {request.pickup.scheduledDate ? (
              <div>
                <p className="text-muted-foreground">Scheduled pickup</p>
                <p className="font-medium">
                  {formatDateTime(request.pickup.scheduledDate)} ·{" "}
                  {request.pickup.scheduledTimeSlot
                    ? TIME_SLOT_LABELS[request.pickup.scheduledTimeSlot]
                    : ""}
                </p>
              </div>
            ) : null}
            {request.pickup.instructions ? (
              <div>
                <p className="text-muted-foreground">Instructions</p>
                <p className="font-medium">{request.pickup.instructions}</p>
              </div>
            ) : null}
            <Separator />
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Estimated fee</span>
              <span className="font-medium">{formatTaka(request.estimatedFee)}</span>
            </div>
            {request.finalFee !== undefined ? (
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Final fee</span>
                <span className="text-base font-semibold">{formatTaka(request.finalFee)}</span>
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>

      {request.collection?.collectedAt ? (
        <Card>
          <CardHeader>
            <CardTitle>Collection details</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2 text-sm">
            <p>
              <span className="text-muted-foreground">Collected at: </span>
              {formatDateTime(request.collection.collectedAt)}
            </p>
            {request.collection.notes ? (
              <p>
                <span className="text-muted-foreground">Operator notes: </span>
                {request.collection.notes}
              </p>
            ) : null}
          </CardContent>
        </Card>
      ) : null}
    </>
  );
}
