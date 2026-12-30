"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiGet, apiPatch } from "@/lib/api-client";
import { formatDateTime, formatTaka, TIME_SLOT_LABELS } from "@/lib/constants";
import type { AppUser, CollectionRequest, ServiceArea } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";

export default function AdminRequestDetailPage() {
  const params = useParams<{ requestId: string }>();
  const requestId = params.requestId;
  const queryClient = useQueryClient();
  const [operatorId, setOperatorId] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");

  const { data: request, isLoading, error } = useQuery({
    queryKey: ["admin-request", requestId],
    queryFn: async () => (await apiGet<CollectionRequest>(`/admin/requests/${requestId}`)).data,
  });

  const operatorsQuery = useQuery({
    queryKey: ["admin-operators"],
    queryFn: async () => (await apiGet<AppUser[]>("/admin/operators")).data,
  });

  const areasQuery = useQuery({
    queryKey: ["service-areas", "public"],
    queryFn: async () => (await apiGet<ServiceArea[]>("/service-areas")).data,
  });

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["admin-request", requestId] });
    queryClient.invalidateQueries({ queryKey: ["admin-requests"] });
    queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
  };

  const assignMutation = useMutation({
    mutationFn: async (mode: "assign" | "reassign") =>
      apiPatch(`/admin/requests/${requestId}/${mode}`, { operatorId }),
    onSuccess: () => {
      toast.success("Operator updated");
      refresh();
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const rejectMutation = useMutation({
    mutationFn: async () =>
      apiPatch(`/admin/requests/${requestId}/reject`, { rejectionReason }),
    onSuccess: () => {
      toast.success("Request rejected");
      refresh();
    },
    onError: (err: Error) => toast.error(err.message),
  });

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-56 w-full rounded-xl" />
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

  const activeOperators = (operatorsQuery.data ?? []).filter((operator) => operator.isActive);
  const area = areasQuery.data?.find((entry) => entry._id === request.serviceAreaId);
  const currentOperator = operatorsQuery.data?.find((operator) => operator.authUserId === request.operatorId);
  const canAssign = request.requestStatus === "REQUESTED";
  const canReassign = ["APPROVED", "SCHEDULED"].includes(request.requestStatus);

  return (
    <>
      <PageHeader
        title={request.requestNumber}
        description={`Submitted on ${formatDateTime(request.createdAt)}`}
        actions={
          <Button asChild variant="outline">
            <Link href="/admin/requests">Back to requests</Link>
          </Button>
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <StatusBadge status={request.requestStatus} />
        <StatusBadge status={request.paymentStatus} kind="payment" />
        {request.rejectionReason ? (
          <span className="text-sm text-destructive">Reason: {request.rejectionReason}</span>
        ) : null}
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Items</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Category</TableHead>
                  <TableHead>Estimated</TableHead>
                  <TableHead>Actual</TableHead>
                  <TableHead>Unit price</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {request.items.map((item, index) => (
                  <TableRow key={`${item.categoryId}-${index}`}>
                    <TableCell className="font-medium">{item.categoryNameSnapshot}</TableCell>
                    <TableCell>{item.estimatedWeightKg} kg</TableCell>
                    <TableCell>{item.actualWeightKg !== undefined ? `${item.actualWeightKg} kg` : "-"}</TableCell>
                    <TableCell>{formatTaka(item.unitPriceSnapshot)}/kg</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <div className="flex flex-wrap justify-between gap-2 border-t p-4 text-sm">
              <span>Estimated fee: {formatTaka(request.estimatedFee)}</span>
              {request.finalFee !== undefined ? (
                <span className="font-semibold">Final fee: {formatTaka(request.finalFee)}</span>
              ) : null}
            </div>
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
              <p className="text-muted-foreground">Preferred pickup</p>
              <p className="font-medium">
                {formatDateTime(request.pickup.preferredDate)} · {TIME_SLOT_LABELS[request.pickup.preferredTimeSlot]}
              </p>
            </div>
            {request.pickup.scheduledDate ? (
              <div>
                <p className="text-muted-foreground">Scheduled pickup</p>
                <p className="font-medium">
                  {formatDateTime(request.pickup.scheduledDate)} ·{" "}
                  {request.pickup.scheduledTimeSlot ? TIME_SLOT_LABELS[request.pickup.scheduledTimeSlot] : ""}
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
            <div>
              <p className="text-muted-foreground">Assigned operator</p>
              <p className="font-medium">
                {currentOperator ? `${currentOperator.name} (${currentOperator.email})` : "Not assigned"}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {canAssign ? (
        <Card>
          <CardHeader>
            <CardTitle>Assign operator</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-col gap-2 sm:max-w-md">
              <Label htmlFor="operator">Operator</Label>
              <Select value={operatorId} onValueChange={setOperatorId}>
                <SelectTrigger id="operator" className="w-full">
                  <SelectValue placeholder="Select an active operator" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {activeOperators.map((operator) => (
                      <SelectItem key={operator.authUserId} value={operator.authUserId}>
                        {operator.name} — {operator.email}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                disabled={!operatorId || assignMutation.isPending}
                onClick={() => assignMutation.mutate("assign")}
              >
                {assignMutation.isPending ? "Assigning…" : "Approve and assign"}
              </Button>
            </div>
            <Separator />
            <div className="flex flex-col gap-2 sm:max-w-md">
              <Label htmlFor="rejectReason">Rejection reason</Label>
              <Input
                id="rejectReason"
                placeholder="Explain why this request is rejected"
                value={rejectionReason}
                onChange={(event) => setRejectionReason(event.target.value)}
              />
            </div>
            <div>
              <Button
                variant="outline"
                disabled={rejectionReason.trim().length < 3 || rejectMutation.isPending}
                onClick={() => rejectMutation.mutate()}
              >
                {rejectMutation.isPending ? "Rejecting…" : "Reject request"}
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {canReassign ? (
        <Card>
          <CardHeader>
            <CardTitle>Reassign operator</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex flex-1 flex-col gap-2">
              <Label htmlFor="reassignOperator">New operator</Label>
              <Select value={operatorId} onValueChange={setOperatorId}>
                <SelectTrigger id="reassignOperator" className="w-full">
                  <SelectValue placeholder="Select an active operator" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {activeOperators
                      .filter((operator) => operator.authUserId !== request.operatorId)
                      .map((operator) => (
                        <SelectItem key={operator.authUserId} value={operator.authUserId}>
                          {operator.name} — {operator.email}
                        </SelectItem>
                      ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
            <Button
              disabled={!operatorId || assignMutation.isPending}
              onClick={() => assignMutation.mutate("reassign")}
            >
              {assignMutation.isPending ? "Reassigning…" : "Reassign"}
            </Button>
          </CardContent>
        </Card>
      ) : null}
    </>
  );
}
