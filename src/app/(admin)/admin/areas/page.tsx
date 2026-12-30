"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiDelete, apiGet, apiPatch, apiPost } from "@/lib/api-client";
import type { ServiceArea } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";

const schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  city: z.string().min(2, "City is required"),
  district: z.string().min(2, "District is required"),
  description: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export default function AdminAreasPage() {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<ServiceArea | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-areas"],
    queryFn: async () => (await apiGet<ServiceArea[]>("/admin/service-areas?limit=100")).data,
  });

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", city: "", district: "", description: "" },
  });

  const resetForm = () => {
    setEditing(null);
    form.reset({ name: "", city: "", district: "", description: "" });
  };

  const saveMutation = useMutation({
    mutationFn: async (values: FormValues) => {
      const payload = {
        name: values.name,
        city: values.city,
        district: values.district,
        description: values.description || undefined,
      };
      if (editing) {
        return apiPatch(`/admin/service-areas/${editing._id}`, payload);
      }
      return apiPost("/admin/service-areas", payload);
    },
    onSuccess: () => {
      toast.success(editing ? "Service area updated" : "Service area created");
      queryClient.invalidateQueries({ queryKey: ["admin-areas"] });
      queryClient.invalidateQueries({ queryKey: ["service-areas"] });
      resetForm();
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const toggleMutation = useMutation({
    mutationFn: async (area: ServiceArea) =>
      apiPatch(`/admin/service-areas/${area._id}`, {
        status: area.status === "ACTIVE" ? "INACTIVE" : "ACTIVE",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-areas"] });
      queryClient.invalidateQueries({ queryKey: ["service-areas"] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const deleteMutation = useMutation({
    mutationFn: async (areaId: string) => apiDelete(`/admin/service-areas/${areaId}`),
    onSuccess: () => {
      toast.success("Service area deleted");
      queryClient.invalidateQueries({ queryKey: ["admin-areas"] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  return (
    <>
      <PageHeader title="Service areas" description="Choose where CleanLoop offers pickup service." />

      <div className="grid gap-5 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>{editing ? "Edit area" : "Add area"}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={form.handleSubmit((values) => saveMutation.mutate(values))} noValidate>
              <FieldGroup>
                <Field data-invalid={Boolean(form.formState.errors.name)}>
                  <FieldLabel htmlFor="area-name">Area name</FieldLabel>
                  <Input id="area-name" aria-invalid={Boolean(form.formState.errors.name)} {...form.register("name")} />
                  <FieldError errors={form.formState.errors.name ? [form.formState.errors.name] : undefined} />
                </Field>
                <Field data-invalid={Boolean(form.formState.errors.city)}>
                  <FieldLabel htmlFor="area-city">City</FieldLabel>
                  <Input id="area-city" aria-invalid={Boolean(form.formState.errors.city)} {...form.register("city")} />
                  <FieldError errors={form.formState.errors.city ? [form.formState.errors.city] : undefined} />
                </Field>
                <Field data-invalid={Boolean(form.formState.errors.district)}>
                  <FieldLabel htmlFor="area-district">District</FieldLabel>
                  <Input
                    id="area-district"
                    aria-invalid={Boolean(form.formState.errors.district)}
                    {...form.register("district")}
                  />
                  <FieldError
                    errors={form.formState.errors.district ? [form.formState.errors.district] : undefined}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="area-description">Description (optional)</FieldLabel>
                  <Input id="area-description" {...form.register("description")} />
                </Field>
                <div className="flex gap-2">
                  <Button type="submit" disabled={saveMutation.isPending}>
                    {saveMutation.isPending ? "Saving…" : editing ? "Save changes" : "Add area"}
                  </Button>
                  {editing ? (
                    <Button type="button" variant="outline" onClick={resetForm}>
                      Cancel
                    </Button>
                  ) : null}
                </div>
              </FieldGroup>
            </form>
          </CardContent>
        </Card>

        <div className="lg:col-span-2">
          {error ? (
            <Alert variant="destructive">
              <AlertTitle>Could not load service areas</AlertTitle>
              <AlertDescription>{(error as Error).message}</AlertDescription>
            </Alert>
          ) : isLoading ? (
            <Skeleton className="h-64 w-full rounded-xl" />
          ) : !data?.length ? (
            <EmptyState title="No service areas yet" description="Add your first area on the left." />
          ) : (
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Area</TableHead>
                      <TableHead>City</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.map((area) => (
                      <TableRow key={area._id}>
                        <TableCell>
                          <p className="font-medium">{area.name}</p>
                          <p className="text-xs text-muted-foreground">{area.district}</p>
                        </TableCell>
                        <TableCell>{area.city}</TableCell>
                        <TableCell>
                          <StatusBadge status={area.status} kind="generic" />
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setEditing(area);
                                form.reset({
                                  name: area.name,
                                  city: area.city,
                                  district: area.district,
                                  description: area.description ?? "",
                                });
                              }}
                            >
                              Edit
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={toggleMutation.isPending}
                              onClick={() => toggleMutation.mutate(area)}
                            >
                              {area.status === "ACTIVE" ? "Deactivate" : "Activate"}
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={deleteMutation.isPending}
                              onClick={() => {
                                if (window.confirm(`Delete "${area.name}"?`)) deleteMutation.mutate(area._id);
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
          )}
        </div>
      </div>
    </>
  );
}
