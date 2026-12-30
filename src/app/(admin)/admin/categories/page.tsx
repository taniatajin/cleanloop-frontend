"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import { apiDelete, apiGet } from "@/lib/api-client";
import { formatTaka } from "@/lib/constants";
import type { ApiMeta, WasteCategory } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { SimplePagination } from "@/components/shared/pagination";

export default function AdminCategoriesPage() {
  const [page, setPage] = useState(1);
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-categories", page],
    queryFn: async () => {
      const response = await apiGet<WasteCategory[]>(`/admin/categories?page=${page}&limit=10`);
      return { items: response.data, meta: response.meta as ApiMeta };
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (categoryId: string) => apiDelete(`/admin/categories/${categoryId}`),
    onSuccess: () => {
      toast.success("Category deleted");
      queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  return (
    <>
      <PageHeader
        title="Waste categories"
        description="Manage the waste types customers can request."
        actions={
          <Button asChild>
            <Link href="/admin/categories/new">
              <Plus data-icon="inline-start" />
              New category
            </Link>
          </Button>
        }
      />

      {error ? (
        <Alert variant="destructive">
          <AlertTitle>Could not load categories</AlertTitle>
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
          title="No categories yet"
          description="Create your first waste category so customers can book pickups."
          action={
            <Button asChild>
              <Link href="/admin/categories/new">New category</Link>
            </Button>
          }
        />
      ) : (
        <>
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Price / kg</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.items.map((category) => (
                    <TableRow key={category._id}>
                      <TableCell>
                        <p className="font-medium">{category.name}</p>
                        <p className="text-xs text-muted-foreground">{category.slug}</p>
                      </TableCell>
                      <TableCell>{formatTaka(category.pricePerKg)}</TableCell>
                      <TableCell>
                        <StatusBadge status={category.status} kind="generic" />
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button asChild variant="outline" size="sm">
                            <Link href={`/admin/categories/${category._id}/edit`}>Edit</Link>
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={deleteMutation.isPending}
                            onClick={() => {
                              if (window.confirm(`Delete "${category.name}"?`)) {
                                deleteMutation.mutate(category._id);
                              }
                            }}
                          >
                            Delete
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
          <SimplePagination meta={data.meta} onPageChange={setPage} />
        </>
      )}
    </>
  );
}
