"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiPatch } from "@/lib/api-client";
import { useCurrentUser } from "@/features/auth/use-current-user";
import type { AppUser } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/shared/page-header";

const schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z
    .string()
    .max(20, "Phone number is too long")
    .optional()
    .or(z.literal("")),
});

type FormValues = z.infer<typeof schema>;

export default function ProfilePage() {
  const queryClient = useQueryClient();
  const { user, isLoading } = useCurrentUser();

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", phone: "" },
  });

  useEffect(() => {
    if (user) {
      form.reset({ name: user.name, phone: user.phone ?? "" });
    }
  }, [user, form]);

  const mutation = useMutation({
    mutationFn: async (values: FormValues) =>
      apiPatch<AppUser>("/users/me", {
        name: values.name,
        phone: values.phone || undefined,
      }),
    onSuccess: () => {
      toast.success("Profile updated");
      queryClient.invalidateQueries({ queryKey: ["me"] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  return (
    <>
      <PageHeader title="Profile" description="Update your contact details." />

      {isLoading ? (
        <Skeleton className="h-64 w-full max-w-xl rounded-xl" />
      ) : (
        <Card className="max-w-xl">
          <CardHeader>
            <CardTitle>Account details</CardTitle>
            <CardDescription>Signed in as {user?.email}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={form.handleSubmit((values) => mutation.mutate(values))} noValidate>
              <FieldGroup>
                <Field data-invalid={Boolean(form.formState.errors.name)}>
                  <FieldLabel htmlFor="name">Full name</FieldLabel>
                  <Input
                    id="name"
                    autoComplete="name"
                    aria-invalid={Boolean(form.formState.errors.name)}
                    {...form.register("name")}
                  />
                  <FieldError errors={form.formState.errors.name ? [form.formState.errors.name] : undefined} />
                </Field>
                <Field data-invalid={Boolean(form.formState.errors.phone)}>
                  <FieldLabel htmlFor="phone">Phone (optional)</FieldLabel>
                  <Input
                    id="phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="+880 1700-000000"
                    aria-invalid={Boolean(form.formState.errors.phone)}
                    {...form.register("phone")}
                  />
                  <FieldError errors={form.formState.errors.phone ? [form.formState.errors.phone] : undefined} />
                </Field>
                <Field>
                  <FieldLabel htmlFor="email">Email</FieldLabel>
                  <Input id="email" type="email" value={user?.email ?? ""} disabled readOnly />
                </Field>
                <Button type="submit" disabled={mutation.isPending}>
                  {mutation.isPending ? "Saving…" : "Save changes"}
                </Button>
              </FieldGroup>
            </form>
          </CardContent>
        </Card>
      )}
    </>
  );
}
