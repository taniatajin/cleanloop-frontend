"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { apiGet } from "@/lib/api-client";
import { formatDate, formatTaka, REQUEST_STATUS_LABELS } from "@/lib/constants";
import type { ApiMeta, CollectionRequest } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { SimplePagination } from "@/components/shared/pagination";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function MyRequestsPage() {
  const [status, setStatus] = useState("ALL");
  const [page, setPage] = useState(1);

  const { data, isLoading, error } = useQuery({
    queryKey: ["requests", "my", status, page],
    queryFn: async () => {
      const params = new URLSearchParams({ page: String(page), limit: "10" });
      if (status !== "ALL") params.set("status", status);
      const response = await apiGet<CollectionRequest[]>(`/requests/my?${params.toString()}`);
      return { items: response.data, meta: response.meta as ApiMeta };
    },
  });

  return (
    <>
      <PageHeader
        title="My requests"
        description="Every pickup request you have submitted."
        actions={
          <Button asChild>
            <Link href="/dashboard/request-pickup">
              <Plus data-icon="inline-start" />
              New request
            </Link>
          </Button>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <Select
          value={status}
          onValueChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-full sm:w-56" aria-label="Filter by status">
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="ALL">All statuses</SelectItem>
              {Object.entries(REQUEST_STATUS_LABELS).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      {error ? (
        <Alert variant="destructive">
          <AlertTitle>Could not load requests</AlertTitle>
          <AlertDescription>{(error as Error).message}</AlertDescription>
        </Alert>
      ) : isLoading ? (
        <div className="flex flex-col gap-3">
          {[1, 2, 3].map((item) => (
            <Skeleton key={item} className="h-20 w-full rounded-xl" />
          ))}
        </div>
      ) : !data?.items.length ? (
        <EmptyState
          title="No requests found"
          description={status === "ALL" ? "You have not requested a pickup yet." : "No requests match this status."}
          action={
            <Button asChild>
              <Link href="/dashboard/request-pickup">Request pickup</Link>
            </Button>
          }
        />
      ) : (
        <>
          <Card className="hidden md:block">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Request</TableHead>
                    <TableHead>Items</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.items.map((request) => (
                    <TableRow key={request._id}>
                      <TableCell className="font-medium">{request.requestNumber}</TableCell>
                      <TableCell className="max-w-56 truncate">
                        {request.items.map((item) => item.categoryNameSnapshot).join(", ")}
                      </TableCell>
                      <TableCell>{formatDate(request.createdAt)}</TableCell>
                      <TableCell>{formatTaka(request.finalFee ?? request.estimatedFee)}</TableCell>
                      <TableCell>
                        <StatusBadge status={request.requestStatus} />
                      </TableCell>
                      <TableCell className="text-right">
                        <Button asChild variant="outline" size="sm">
                          <Link href={`/dashboard/requests/${request._id}`}>View</Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <div className="flex flex-col gap-3 md:hidden">
            {data.items.map((request) => (
              <Card key={request._id}>
                <CardContent className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <Link href={`/dashboard/requests/${request._id}`} className="font-medium hover:underline">
                      {request.requestNumber}
                    </Link>
                    <StatusBadge status={request.requestStatus} />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {request.items.map((item) => item.categoryNameSnapshot).join(", ")}
                  </p>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">{formatDate(request.createdAt)}</span>
                    <span className="font-medium">{formatTaka(request.finalFee ?? request.estimatedFee)}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <SimplePagination meta={data.meta} onPageChange={setPage} />
        </>
      )}
    </>
  );
}
