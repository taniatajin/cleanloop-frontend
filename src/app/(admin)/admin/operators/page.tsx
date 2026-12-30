"use client";

import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import { apiDelete, apiGet, apiPatch } from "@/lib/api-client";
import { formatDate } from "@/lib/constants";
import type { AppUser } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";

export default function AdminOperatorsPage() {
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-operators"],
    queryFn: async () => (await apiGet<AppUser[]>("/admin/operators")).data,
  });

  const toggleMutation = useMutation({
    mutationFn: async (operator: AppUser) =>
      apiPatch(`/admin/operators/${operator.authUserId}`, { isActive: !operator.isActive }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-operators"] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const removeMutation = useMutation({
    mutationFn: async (operator: AppUser) => apiDelete(`/admin/operators/${operator.authUserId}`),
    onSuccess: () => {
      toast.success("Operator deactivated");
      queryClient.invalidateQueries({ queryKey: ["admin-operators"] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  return (
    <>
      <PageHeader
        title="Operators"
        description="Create and manage collection operator accounts."
        actions={
          <Button asChild>
            <Link href="/admin/operators/new">
              <Plus data-icon="inline-start" />
              New operator
            </Link>
          </Button>
        }
      />

      {error ? (
        <Alert variant="destructive">
          <AlertTitle>Could not load operators</AlertTitle>
          <AlertDescription>{(error as Error).message}</AlertDescription>
        </Alert>
      ) : isLoading ? (
        <div className="flex flex-col gap-3">
          {[1, 2, 3].map((item) => (
            <Skeleton key={item} className="h-16 w-full rounded-xl" />
          ))}
        </div>
      ) : !data?.length ? (
        <EmptyState
          title="No operators yet"
          description="Create an operator account so pickups can be assigned."
          action={
            <Button asChild>
              <Link href="/admin/operators/new">New operator</Link>
            </Button>
          }
        />
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((operator) => (
                  <TableRow key={operator._id}>
                    <TableCell className="font-medium">{operator.name}</TableCell>
                    <TableCell>{operator.email}</TableCell>
                    <TableCell>{operator.phone || "-"}</TableCell>
                    <TableCell>{formatDate(operator.createdAt)}</TableCell>
                    <TableCell>
                      <StatusBadge status={operator.isActive ? "ACTIVE" : "INACTIVE"} kind="generic" />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button asChild size="sm" variant="outline">
                          <Link href={`/admin/operators/${operator.authUserId}`}>Edit</Link>
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={toggleMutation.isPending}
                          onClick={() => toggleMutation.mutate(operator)}
                        >
                          {operator.isActive ? "Deactivate" : "Activate"}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={removeMutation.isPending || !operator.isActive}
                          onClick={() => {
                            if (window.confirm(`Deactivate ${operator.name}?`)) removeMutation.mutate(operator);
                          }}
                        >
                          Remove
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </>
  );
}
