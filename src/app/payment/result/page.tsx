"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, Clock, XCircle, ReceiptText } from "lucide-react";
import { apiGet } from "@/lib/api-client";
import { formatTaka, PAYMENT_STATUS_TEXT } from "@/lib/constants";
import type { Payment } from "@/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Logo } from "@/components/shared/logo";
import { StatusBadge } from "@/components/shared/status-badge";

function PaymentResultContent() {
  const searchParams = useSearchParams();
  const paymentId = searchParams.get("paymentId");

  const { data, isLoading, error } = useQuery({
    queryKey: ["payment", paymentId],
    enabled: Boolean(paymentId),
    retry: 1,
    queryFn: async () => (await apiGet<Payment>(`/payments/${paymentId}`)).data,
  });

  const verified = data?.status === "PAID" && data?.verificationStatus === "VERIFIED";

  return (
    <div className="flex min-h-svh flex-col bg-[radial-gradient(circle_at_top,#d8f3dc_0%,transparent_55%)] dark:bg-[radial-gradient(circle_at_top,#1f4a39_0%,transparent_55%)]">
      <header className="flex h-16 items-center px-4 sm:px-8">
        <Logo />
      </header>
      <main className="flex flex-1 items-start justify-center px-4 py-10 sm:py-16">
        <Card className="w-full max-w-lg">
          {!paymentId ? (
            <>
              <CardHeader>
                <CardTitle>Payment result</CardTitle>
                <CardDescription>No payment reference was provided in the link.</CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild>
                  <Link href="/dashboard/payments">Go to my payments</Link>
                </Button>
              </CardContent>
            </>
          ) : isLoading ? (
            <CardContent className="flex items-center justify-center gap-2 py-12 text-muted-foreground">
              <Spinner />
              Verifying your payment…
            </CardContent>
          ) : error ? (
            <CardContent className="flex flex-col gap-4">
              <Alert variant="destructive">
                <AlertTitle>Could not load the payment</AlertTitle>
                <AlertDescription>{(error as Error).message}</AlertDescription>
              </Alert>
              <Button asChild variant="outline">
                <Link href="/dashboard/payments">Back to payments</Link>
              </Button>
            </CardContent>
          ) : data ? (
            <>
              <CardHeader className="items-center text-center">
                <span
                  className={
                    verified
                      ? "flex size-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                      : data.status === "PENDING" || data.status === "INITIATED"
                        ? "flex size-14 items-center justify-center rounded-full bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-200"
                        : "flex size-14 items-center justify-center rounded-full bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300"
                  }
                >
                  {verified ? (
                    <CheckCircle2 className="size-7" />
                  ) : data.status === "PENDING" || data.status === "INITIATED" ? (
                    <Clock className="size-7" />
                  ) : (
                    <XCircle className="size-7" />
                  )}
                </span>
                <CardTitle className="text-xl">
                  {verified
                    ? "Payment verified"
                    : data.status === "PENDING" || data.status === "INITIATED"
                      ? "Payment pending"
                      : "Payment not completed"}
                </CardTitle>
                <CardDescription>
                  {verified
                    ? "Your payment is confirmed. Thank you for recycling with CleanLoop."
                    : data.status === "PENDING" || data.status === "INITIATED"
                      ? "The gateway has not confirmed the payment yet. Check again in a moment."
                      : data.failureReason || "The payment failed or was cancelled. You can try again."}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <dl className="grid grid-cols-2 gap-3 rounded-xl border bg-muted/40 p-4 text-sm">
                  <div>
                    <dt className="text-muted-foreground">Amount</dt>
                    <dd className="font-medium">{formatTaka(data.amount)}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Status</dt>
                    <dd>
                      <StatusBadge status={data.status} kind="generic" />
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Provider</dt>
                    <dd className="font-medium">{data.provider}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Transaction</dt>
                    <dd className="truncate font-mono text-xs" title={data.transactionId}>
                      {data.transactionId}
                    </dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-muted-foreground">Verification</dt>
                    <dd className="flex items-center gap-2 font-medium">
                      <ReceiptText className="size-4 text-brand-leaf" />
                      {data.verificationStatus} · {PAYMENT_STATUS_TEXT[data.status] ?? data.status}
                    </dd>
                  </div>
                </dl>
                <div className="flex flex-wrap gap-2">
                  <Button asChild>
                    <Link href="/dashboard/requests">View my requests</Link>
                  </Button>
                  <Button asChild variant="outline">
                    <Link href="/dashboard/payments">All payments</Link>
                  </Button>
                </div>
              </CardContent>
            </>
          ) : null}
        </Card>
      </main>
    </div>
  );
}

export default function PaymentResultPage() {
  return (
    <Suspense fallback={null}>
      <PaymentResultContent />
    </Suspense>
  );
}
