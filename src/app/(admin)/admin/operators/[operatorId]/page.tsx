"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiGet, apiPatch } from "@/lib/api-client";
import type { AppUser } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { PageHeader } from "@/components/shared/page-header";

const schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().optional(),
  isActive: z.boolean(),
});

type FormValues = z.infer<typeof schema>;

export default function EditOperatorPage() {
  const params = useParams<{ operatorId: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-operators"],
    queryFn: async () => (await apiGet<AppUser[]>("/admin/operators")).data,
    select: (operators) => operators.find((operator) => operator.authUserId === params.operatorId),
  });

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", phone: "", isActive: true },
  });

  useEffect(() => {
    if (data) form.reset({ name: data.name, phone: data.phone ?? "", isActive: data.isActive });
  }, [data, form]);

  const mutation = useMutation({
    mutationFn: async (values: FormValues) =>
      apiPatch(`/admin/operators/${params.operatorId}`, {
        name: values.name,
        phone: values.phone || undefined,
        isActive: values.isActive,
      }),
    onSuccess: () => {
      toast.success("Operator updated");
      queryClient.invalidateQueries({ queryKey: ["admin-operators"] });
      router.push("/admin/operators");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  return (
    <>
      <PageHeader title="Edit operator" description="Update operator details or deactivate the account." />
      {isLoading ? (
        <Skeleton className="h-72 w-full max-w-xl rounded-xl" />
      ) : error || !data ? (
        <Alert variant="destructive">
          <AlertTitle>Could not load this operator</AlertTitle>
          <AlertDescription>{error ? (error as Error).message : "Operator not found in the active list."}</AlertDescription>
        </Alert>
      ) : (
        <Card className="max-w-xl">
          <CardHeader>
            <CardTitle>{data.email}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={form.handleSubmit((values) => mutation.mutate(values))} noValidate>
              <FieldGroup>
                <Field data-invalid={Boolean(form.formState.errors.name)}>
                  <FieldLabel htmlFor="name">Full name</FieldLabel>
                  <Input id="name" aria-invalid={Boolean(form.formState.errors.name)} {...form.register("name")} />
                  <FieldError errors={form.formState.errors.name ? [form.formState.errors.name] : undefined} />
                </Field>
                <Field>
                  <FieldLabel htmlFor="phone">Phone</FieldLabel>
                  <Input id="phone" type="tel" {...form.register("phone")} />
                </Field>
                <Field>
                  <FieldLabel htmlFor="isActive">Account active</FieldLabel>
                  <label className="flex items-center gap-2 text-sm">
                    <input id="isActive" type="checkbox" {...form.register("isActive")} />
                    Allow this operator to sign in and receive assignments
                  </label>
                </Field>
                <div className="flex gap-2">
                  <Button type="submit" disabled={mutation.isPending}>
                    {mutation.isPending ? "Saving…" : "Save changes"}
                  </Button>
                  <Button type="button" variant="outline" onClick={() => router.push("/admin/operators")}>
                    Cancel
                  </Button>
                </div>
              </FieldGroup>
            </form>
          </CardContent>
        </Card>
      )}
    </>
  );
}
