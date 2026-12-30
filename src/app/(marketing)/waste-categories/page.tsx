"use client";

import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api-client";
import { formatTaka } from "@/lib/constants";
import type { WasteCategory } from "@/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";

export default function WasteCategoriesPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["categories", "public"],
    queryFn: async () => (await apiGet<WasteCategory[]>("/categories")).data,
  });

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-14 sm:px-6">
      <PageHeader
        title="Waste categories"
        description="See what we collect, what it costs per kilogram, and what you can put in each category."
      />

      {error ? (
        <Alert variant="destructive">
          <AlertTitle>Could not load categories</AlertTitle>
          <AlertDescription>{(error as Error).message}</AlertDescription>
        </Alert>
      ) : null}

      {isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <Skeleton key={item} className="h-56 w-full rounded-xl" />
          ))}
        </div>
      ) : !data || data.length === 0 ? (
        <EmptyState
          title="No categories yet"
          description="Waste categories will appear here as soon as the CleanLoop team adds them."
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((category) => (
            <Card key={category._id} className="h-full">
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <CardTitle className="text-lg">{category.name}</CardTitle>
                  <Badge variant="secondary">{formatTaka(category.pricePerKg)} / kg</Badge>
                </div>
                <CardDescription>{category.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-2">
                {category.acceptedExamples.length > 0 ? (
                  <>
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Accepted examples
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {category.acceptedExamples.map((example) => (
                        <Badge key={example} variant="outline">
                          {example}
                        </Badge>
                      ))}
                    </div>
                  </>
                ) : null}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
