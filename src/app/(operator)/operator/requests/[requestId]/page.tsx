"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiGet, apiPatch, apiPost } from "@/lib/api-client";
import { formatDate, formatDateTime, formatTaka, TIME_SLOT_LABELS } from "@/lib/constants";
import type { CollectionRequest } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";

export default function OperatorRequestDetailPage() {
  const params = useParams<{ requestId: string }>();
  const requestId = params.requestId;
  const queryClient = useQueryClient();

  const [scheduleDate, setScheduleDate] = useState("");
  const [scheduleSlot, setScheduleSlot] = useState<"MORNING" | "AFTERNOON" | "EVENING">("MORNING");
  const [actualWeights, setActualWeights] = useState<Record<string, string>>({});
  const [collectionNotes, setCollectionNotes] = useState("");
  const [recyclable, setRecyclable] = useState<Record<string, string>>({});
  const [nonRecyclable, setNonRecyclable] = useState<Record<string, string>>({});
  const [center, setCenter] = useState("");

  const { data: request, isLoading, error } = useQuery({
    queryKey: ["operator-request", requestId],
    queryFn: async () => (await apiGet<CollectionRequest>(`/operator/requests/${requestId}`)).data,
  });

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["operator-request", requestId] });
    queryClient.invalidateQueries({ queryKey: ["operator-requests"] });
    queryClient.invalidateQueries({ queryKey: ["operator-dashboard"] });
  };

  const scheduleMutation = useMutation({
    mutationFn: async () =>
      apiPatch(`/operator/requests/${requestId}/schedule`, {
        scheduledDate: new Date(`${scheduleDate}T09:00:00`).toISOString(),
        scheduledTimeSlot: scheduleSlot,
      }),
    onSuccess: () => {
      toast.success("Pickup scheduled");
      refresh();
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const collectionMutation = useMutation({
    mutationFn: async () =>
      apiPost(`/operator/requests/${requestId}/collection`, {
        items: (request?.items ?? []).map((item) => ({
          categoryId: item.categoryId,
          actualWeightKg: Number(actualWeights[item.categoryId] ?? 0),
        })),
        notes: collectionNotes || undefined,
      }),
    onSuccess: () => {
      toast.success("Collection recorded and final fee calculated");
      refresh();
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const recyclingMutation = useMutation({
    mutationFn: async () =>
      apiPost(`/operator/requests/${requestId}/recycling`, {
        items: (request?.items ?? []).map((item) => ({
          categoryId: item.categoryId,
          recyclableWeightKg: Number(recyclable[item.categoryId] ?? 0),
          nonRecyclableWeightKg: Number(nonRecyclable[item.categoryId] ?? 0),
          recyclingCenter: center || undefined,
        })),
      }),
    onSuccess: () => {
      toast.success("Recycling data saved. Open the Recycling page to process each record.");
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

  const status = request.requestStatus;

  return (
    <>
      <PageHeader
        title={request.requestNumber}
        description={`Customer pickup at ${request.pickup.address}`}
        actions={
          <Button asChild variant="outline">
            <Link href="/operator/requests">Back to requests</Link>
          </Button>
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <StatusBadge status={status} />
        <StatusBadge status={request.paymentStatus} kind="payment" />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Request details</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 text-sm">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <p className="text-muted-foreground">Preferred pickup</p>
                <p className="font-medium">
                  {formatDate(request.pickup.preferredDate)} · {TIME_SLOT_LABELS[request.pickup.preferredTimeSlot]}
                </p>
              </div>
              {request.pickup.scheduledDate ? (
                <div>
                  <p className="text-muted-foreground">Scheduled pickup</p>
                  <p className="font-medium">
                    {formatDate(request.pickup.scheduledDate)} ·{" "}
                    {request.pickup.scheduledTimeSlot
                      ? TIME_SLOT_LABELS[request.pickup.scheduledTimeSlot]
                      : ""}
                  </p>
                </div>
              ) : null}
            </div>
            {request.pickup.instructions ? (
              <div>
                <p className="text-muted-foreground">Customer instructions</p>
                <p className="font-medium">{request.pickup.instructions}</p>
              </div>
            ) : null}
            <Separator />
            <div className="flex flex-col gap-2">
              {request.items.map((item, index) => (
                <div key={`${item.categoryId}-${index}`} className="flex flex-wrap justify-between gap-2 rounded-lg border p-3">
                  <div>
                    <p className="font-medium">{item.categoryNameSnapshot}</p>
                    {item.description ? (
                      <p className="text-xs text-muted-foreground">{item.description}</p>
                    ) : null}
                  </div>
                  <div className="text-right text-xs">
                    <p>Estimated: {item.estimatedWeightKg} kg</p>
                    <p>
                      Actual: {item.actualWeightKg !== undefined ? `${item.actualWeightKg} kg` : "-"}
                    </p>
                    <p className="text-muted-foreground">{formatTaka(item.unitPriceSnapshot)}/kg</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Estimated fee</span>
              <span className="font-medium">{formatTaka(request.estimatedFee)}</span>
            </div>
            {request.finalFee !== undefined ? (
              <div className="flex justify-between text-base font-semibold">
                <span>Final fee</span>
                <span>{formatTaka(request.finalFee)}</span>
              </div>
            ) : null}
            {request.collection?.collectedAt ? (
              <p className="text-xs text-muted-foreground">
                Collected at {formatDateTime(request.collection.collectedAt)}
                {request.collection.notes ? ` · ${request.collection.notes}` : ""}
              </p>
            ) : null}
          </CardContent>
        </Card>

        <div className="flex flex-col gap-5">
          {status === "APPROVED" ? (
            <Card>
              <CardHeader>
                <CardTitle>Schedule pickup</CardTitle>
                <CardDescription>Confirm the date and time slot with the customer.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="scheduleDate">Pickup date</Label>
                  <Input
                    id="scheduleDate"
                    type="date"
                    value={scheduleDate}
                    onChange={(event) => setScheduleDate(event.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="scheduleSlot">Time slot</Label>
                  <Select value={scheduleSlot} onValueChange={(value) => setScheduleSlot(value as typeof scheduleSlot)}>
                    <SelectTrigger id="scheduleSlot" className="w-full">
                      <SelectValue placeholder="Select time slot" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {Object.entries(TIME_SLOT_LABELS).map(([value, label]) => (
                          <SelectItem key={value} value={value}>
                            {label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>
                <Button
                  disabled={!scheduleDate || scheduleMutation.isPending}
                  onClick={() => scheduleMutation.mutate()}
                >
                  {scheduleMutation.isPending ? "Scheduling…" : "Confirm schedule"}
                </Button>
              </CardContent>
            </Card>
          ) : null}

          {status === "SCHEDULED" ? (
            <Card>
              <CardHeader>
                <CardTitle>Record collection</CardTitle>
                <CardDescription>Enter the actual weight for each category. The final fee is calculated from these numbers.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                {request.items.map((item) => (
                  <div key={item.categoryId} className="flex flex-col gap-1">
                    <Label htmlFor={`actual-${item.categoryId}`}>
                      {item.categoryNameSnapshot} actual weight (kg)
                    </Label>
                    <Input
                      id={`actual-${item.categoryId}`}
                      type="number"
                      min="0"
                      step="0.01"
                      value={actualWeights[item.categoryId] ?? ""}
                      onChange={(event) =>
                        setActualWeights((prev) => ({ ...prev, [item.categoryId]: event.target.value }))
                      }
                    />
                  </div>
                ))}
                <div className="flex flex-col gap-2">
                  <Label htmlFor="collectionNotes">Notes (optional)</Label>
                  <Textarea
                    id="collectionNotes"
                    rows={2}
                    value={collectionNotes}
                    onChange={(event) => setCollectionNotes(event.target.value)}
                  />
                </div>
                <Button
                  disabled={collectionMutation.isPending}
                  onClick={() => {
                    const missing = request.items.some((item) => actualWeights[item.categoryId] === undefined || actualWeights[item.categoryId] === "");
                    if (missing) {
                      toast.error("Enter the actual weight for every category");
                      return;
                    }
                    collectionMutation.mutate();
                  }}
                >
                  {collectionMutation.isPending ? "Saving…" : "Confirm collection"}
                </Button>
              </CardContent>
            </Card>
          ) : null}

          {status === "COLLECTED" ? (
            <Card>
              <CardHeader>
                <CardTitle>Finalize fee</CardTitle>
                <CardDescription>Collection weights are saved. Confirm to request payment.</CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  className="w-full"
                  onClick={() => {
                    collectionMutation.reset();
                    // Finalize fee endpoint
                    apiPatch(`/operator/requests/${requestId}/finalize-fee`)
                      .then(() => {
                        toast.success("Final fee calculated");
                        refresh();
                      })
                      .catch((err: Error) => toast.error(err.message));
                  }}
                >
                  Finalize fee
                </Button>
              </CardContent>
            </Card>
          ) : null}

          {status === "AWAITING_PAYMENT" ? (
            <Card>
              <CardHeader>
                <CardTitle>Waiting for payment</CardTitle>
                <CardDescription>The customer must pay before you can record recycling.</CardDescription>
              </CardHeader>
            </Card>
          ) : null}

          {status === "PAID" ? (
            <Card>
              <CardHeader>
                <CardTitle>Recycling record</CardTitle>
                <CardDescription>
                  Split each collected weight into recyclable and non-recyclable. The sum must match the collected weight.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                {request.items.map((item) => {
                  const collected = item.actualWeightKg ?? 0;
                  const sum =
                    Number(recyclable[item.categoryId] ?? 0) + Number(nonRecyclable[item.categoryId] ?? 0);
                  const valid = Math.abs(sum - collected) < 0.001;
                  return (
                    <div key={item.categoryId} className="flex flex-col gap-2 rounded-lg border p-3">
                      <p className="text-sm font-medium">
                        {item.categoryNameSnapshot}{" "}
                        <span className="font-normal text-muted-foreground">({collected} kg collected)</span>
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="flex flex-col gap-1">
                          <Label htmlFor={`rec-${item.categoryId}`}>Recyclable (kg)</Label>
                          <Input
                            id={`rec-${item.categoryId}`}
                            type="number"
                            min="0"
                            step="0.01"
                            value={recyclable[item.categoryId] ?? ""}
                            onChange={(event) =>
                              setRecyclable((prev) => ({ ...prev, [item.categoryId]: event.target.value }))
                            }
                          />
                        </div>
                        <div className="flex flex-col gap-1">
                          <Label htmlFor={`non-${item.categoryId}`}>Non-recyclable (kg)</Label>
                          <Input
                            id={`non-${item.categoryId}`}
                            type="number"
                            min="0"
                            step="0.01"
                            value={nonRecyclable[item.categoryId] ?? ""}
                            onChange={(event) =>
                              setNonRecyclable((prev) => ({ ...prev, [item.categoryId]: event.target.value }))
                            }
                          />
                        </div>
                      </div>
                      <p className={valid ? "text-xs text-emerald-700 dark:text-emerald-300" : "text-xs text-destructive"}>
                        Total: {sum.toFixed(2)} kg / {collected} kg required
                      </p>
                    </div>
                  );
                })}
                <div className="flex flex-col gap-2">
                  <Label htmlFor="center">Recycling center (optional)</Label>
                  <Input id="center" value={center} onChange={(event) => setCenter(event.target.value)} />
                </div>
                <Button
                  disabled={recyclingMutation.isPending}
                  onClick={() => {
                    const invalid = request.items.some((item) => {
                      const collected = item.actualWeightKg ?? 0;
                      const sum =
                        Number(recyclable[item.categoryId] ?? 0) + Number(nonRecyclable[item.categoryId] ?? 0);
                      return Math.abs(sum - collected) > 0.001;
                    });
                    if (invalid) {
                      toast.error("Recyclable + non-recyclable weight must equal the collected weight for every category");
                      return;
                    }
                    recyclingMutation.mutate();
                  }}
                >
                  {recyclingMutation.isPending ? "Saving…" : "Save recycling record"}
                </Button>
                <Button asChild variant="outline">
                  <Link href="/operator/recycling">Go to recycling page to process</Link>
                </Button>
              </CardContent>
            </Card>
          ) : null}

          {status === "COMPLETED" ? (
            <Card>
              <CardHeader>
                <CardTitle>Request completed</CardTitle>
                <CardDescription>All categories were processed for recycling.</CardDescription>
              </CardHeader>
            </Card>
          ) : null}
        </div>
      </div>
    </>
  );
}
