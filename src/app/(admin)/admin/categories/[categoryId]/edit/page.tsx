"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api-client";
import type { WasteCategory } from "@/types";
import { CategoryForm } from "@/components/shared/category-form";
import { PageHeader } from "@/components/shared/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function EditCategoryPage() {
  const params = useParams<{ categoryId: string }>();
  const { data, isLoading, error } = useQuery({
    queryKey: ["category", params.categoryId],
    queryFn: async () => (await apiGet<WasteCategory>(`/categories/${params.categoryId}`)).data,
  });

  return (
    <>
      <PageHeader title="Edit category" description="Update the details customers see." />
      {isLoading ? (
        <Skeleton className="h-96 w-full max-w-2xl rounded-xl" />
      ) : error || !data ? (
        <Alert variant="destructive">
          <AlertTitle>Could not load this category</AlertTitle>
          <AlertDescription>{error ? (error as Error).message : "Category not found."}</AlertDescription>
        </Alert>
      ) : (
        <CategoryForm category={data} />
      )}
    </>
  );
}
