"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api-client";
import { formatDateTime, formatTaka, PAYMENT_STATUS_TEXT } from "@/lib/constants";
import type { ApiMeta, Payment } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { SimplePagination } from "@/components/shared/pagination";

export default function MyPaymentsPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading, error } = useQuery({
    queryKey: ["payments", "my", page],
    queryFn: async () => {
      const response = await apiGet<Payment[]>(`/payments/my?page=${page}&limit=10`);
      return { items: response.data, meta: response.meta as ApiMeta };
    },
  });

  return (
    <>
      <PageHeader title="Payments" description="All payment attempts for your pickup requests." />

      {error ? (
        <Alert variant="destructive">
          <AlertTitle>Could not load payments</AlertTitle>
          <AlertDescription>{(error as Error).message}</AlertDescription>
        </Alert>
      ) : isLoading ? (
        <div className="flex flex-col gap-3">
          {[1, 2, 3].map((item) => (
            <Skeleton key={item} className="h-16 w-full rounded-xl" />
          ))}
        </div>
      ) : !data?.items.length ? (
        <EmptyState
          title="No payments yet"
          description="Payments appear here after you pay for a completed collection."
        />
      ) : (
        <>
          <Card className="hidden md:block">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Transaction</TableHead>
                    <TableHead>Provider</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Receipt</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.items.map((payment) => (
                    <TableRow key={payment._id}>
                      <TableCell className="font-mono text-xs">{payment.transactionId}</TableCell>
                      <TableCell>{payment.provider}</TableCell>
                      <TableCell>{formatTaka(payment.amount)}</TableCell>
                      <TableCell>
                        <StatusBadge status={payment.status} kind="generic" />
                      </TableCell>
                      <TableCell>{formatDateTime(payment.createdAt)}</TableCell>
                      <TableCell className="text-right">
                        <Link
                          href={`/payment/result?paymentId=${payment._id}`}
                          className="text-sm font-medium text-primary hover:underline"
                        >
                          View result
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <div className="flex flex-col gap-3 md:hidden">
            {data.items.map((payment) => (
              <Card key={payment._id}>
                <CardContent className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium">{formatTaka(payment.amount)}</span>
                    <StatusBadge status={payment.status} kind="generic" />
                  </div>
                  <p className="truncate font-mono text-xs text-muted-foreground">{payment.transactionId}</p>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">{formatDateTime(payment.createdAt)}</span>
                    <Link href={`/payment/result?paymentId=${payment._id}`} className="font-medium text-primary hover:underline">
                      View result
                    </Link>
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
