"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api-client";
import { formatDate, formatTaka, REQUEST_STATUS_LABELS } from "@/lib/constants";
import type { ApiMeta, CollectionRequest } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { SimplePagination } from "@/components/shared/pagination";

export default function AdminRequestsPage() {
  const [status, setStatus] = useState("ALL");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-requests", status, search, page],
    queryFn: async () => {
      const params = new URLSearchParams({ page: String(page), limit: "10" });
      if (status !== "ALL") params.set("status", status);
      if (search.trim()) params.set("search", search.trim());
      const response = await apiGet<CollectionRequest[]>(`/admin/requests?${params.toString()}`);
      return { items: response.data, meta: response.meta as ApiMeta };
    },
  });

  return (
    <>
      <PageHeader title="Requests" description="Review, assign, and track all pickup requests." />

      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          placeholder="Search by request number…"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
          className="sm:max-w-xs"
          aria-label="Search requests by request number"
        />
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
            <Skeleton key={item} className="h-16 w-full rounded-xl" />
          ))}
        </div>
      ) : !data?.items.length ? (
        <EmptyState title="No requests found" description="No requests match this filter." />
      ) : (
        <>
          <Card className="hidden md:block">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Request</TableHead>
                    <TableHead>Items</TableHead>
                    <TableHead>Created</TableHead>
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
                        <Button asChild size="sm" variant="outline">
                          <Link href={`/admin/requests/${request._id}`}>Manage</Link>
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
                    <Link href={`/admin/requests/${request._id}`} className="font-medium hover:underline">
                      {request.requestNumber}
                    </Link>
                    <StatusBadge status={request.requestStatus} />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {request.items.map((item) => item.categoryNameSnapshot).join(", ")}
                  </p>
                  <div className="flex justify-between text-sm">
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
