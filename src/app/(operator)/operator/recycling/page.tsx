"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiGet, apiPatch } from "@/lib/api-client";
import { formatDate } from "@/lib/constants";
import type { ApiMeta, CollectionRequest, RecyclingRecord } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";

export default function OperatorRecyclingPage() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState("paid");

  const paidRequestsQuery = useQuery({
    queryKey: ["operator-requests", "PAID"],
    queryFn: async () =>
      (await apiGet<CollectionRequest[]>("/operator/requests?status=PAID&limit=50")).data,
  });

  const recordsQuery = useQuery({
    queryKey: ["operator-recycling", "all"],
    queryFn: async () => (await apiGet<RecyclingRecord[]>("/operator/recycling?limit=50")).data,
  });

  const processMutation = useMutation({
    mutationFn: async (recordId: string) =>
      apiPatch(`/operator/recycling/${recordId}/process`),
    onSuccess: () => {
      toast.success("Recycling record processed");
      queryClient.invalidateQueries({ queryKey: ["operator-recycling"] });
      queryClient.invalidateQueries({ queryKey: ["operator-requests"] });
      queryClient.invalidateQueries({ queryKey: ["operator-dashboard"] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const paidRequests = paidRequestsQuery.data ?? [];
  const records = recordsQuery.data ?? [];

  return (
    <>
      <PageHeader
        title="Recycling"
        description="Record recyclable and non-recyclable weights for paid pickups, then mark each record as processed."
      />

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="paid">Paid pickups ({paidRequests.length})</TabsTrigger>
          <TabsTrigger value="records">Recycling records ({records.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="paid" className="mt-4">
          {paidRequestsQuery.error ? (
            <Alert variant="destructive">
              <AlertTitle>Could not load paid pickups</AlertTitle>
              <AlertDescription>{(paidRequestsQuery.error as Error).message}</AlertDescription>
            </Alert>
          ) : paidRequestsQuery.isLoading ? (
            <div className="flex flex-col gap-3">
              {[1, 2].map((item) => (
                <Skeleton key={item} className="h-16 w-full rounded-xl" />
              ))}
            </div>
          ) : paidRequests.length === 0 ? (
            <EmptyState
              title="No paid pickups waiting"
              description="Paid requests assigned to you will appear here for recycling."
            />
          ) : (
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Request</TableHead>
                      <TableHead>Items</TableHead>
                      <TableHead>Collected</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paidRequests.map((request) => (
                      <TableRow key={request._id}>
                        <TableCell className="font-medium">{request.requestNumber}</TableCell>
                        <TableCell className="max-w-56 truncate">
                          {request.items.map((item) => item.categoryNameSnapshot).join(", ")}
                        </TableCell>
                        <TableCell>{formatDate(request.collection?.collectedAt ?? request.updatedAt)}</TableCell>
                        <TableCell className="text-right">
                          <Button asChild size="sm">
                            <Link href={`/operator/requests/${request._id}`}>Record recycling</Link>
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="records" className="mt-4">
          {recordsQuery.error ? (
            <Alert variant="destructive">
              <AlertTitle>Could not load recycling records</AlertTitle>
              <AlertDescription>{(recordsQuery.error as Error).message}</AlertDescription>
            </Alert>
          ) : recordsQuery.isLoading ? (
            <div className="flex flex-col gap-3">
              {[1, 2].map((item) => (
                <Skeleton key={item} className="h-16 w-full rounded-xl" />
              ))}
            </div>
          ) : records.length === 0 ? (
            <EmptyState
              title="No recycling records yet"
              description="Open a paid pickup and submit the recyclable and non-recyclable weights."
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {records.map((record) => (
                <Card key={record._id}>
                  <CardHeader className="flex flex-row items-start justify-between gap-2">
                    <div>
                      <CardTitle className="text-base">{record.categoryNameSnapshot}</CardTitle>
                      <CardDescription>{record.recyclingCenter || "No recycling center set"}</CardDescription>
                    </div>
                    <StatusBadge status={record.status} kind="generic" />
                  </CardHeader>
                  <CardContent className="flex flex-col gap-3 text-sm">
                    <div className="grid grid-cols-3 gap-2 rounded-lg border p-3">
                      <div>
                        <p className="text-muted-foreground">Collected</p>
                        <p className="font-medium">{record.collectedWeightKg} kg</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Recyclable</p>
                        <p className="font-medium">{record.recyclableWeightKg} kg</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Non-recyclable</p>
                        <p className="font-medium">{record.nonRecyclableWeightKg} kg</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <Link
                        href={`/operator/requests/${record.requestId}`}
                        className="text-sm text-primary hover:underline"
                      >
                        Open request
                      </Link>
                      {record.status === "PENDING" ? (
                        <Button
                          size="sm"
                          onClick={() => processMutation.mutate(record._id)}
                          disabled={processMutation.isPending}
                        >
                          {processMutation.isPending ? "Processing…" : "Mark processed"}
                        </Button>
                      ) : null}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </>
  );
}
