"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { apiGet, apiPost } from "@/lib/api-client";
import { formatTaka, TIME_SLOT_LABELS } from "@/lib/constants";
import type { CollectionRequest, ServiceArea, WasteCategory } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { PageHeader } from "@/components/shared/page-header";

const schema = z.object({
  serviceAreaId: z.string().min(1, "Choose a service area"),
  address: z.string().min(5, "Enter your full pickup address"),
  preferredDate: z.string().min(1, "Choose a preferred date"),
  preferredTimeSlot: z.enum(["MORNING", "AFTERNOON", "EVENING"]),
  instructions: z.string().optional(),
  items: z
    .array(
      z.object({
        categoryId: z.string().min(1, "Choose a category"),
        estimatedWeightKg: z.coerce.number().positive("Enter an estimated weight"),
        description: z.string().optional(),
      })
    )
    .min(1, "Add at least one waste item"),
});

type FormInput = z.input<typeof schema>;
type FormValues = z.output<typeof schema>;

export default function RequestPickupPage() {
  const router = useRouter();

  const categoriesQuery = useQuery({
    queryKey: ["categories", "public"],
    queryFn: async () => (await apiGet<WasteCategory[]>("/categories")).data,
  });
  const areasQuery = useQuery({
    queryKey: ["service-areas", "public"],
    queryFn: async () => (await apiGet<ServiceArea[]>("/service-areas")).data,
  });

  const categories = categoriesQuery.data ?? [];

  const form = useForm<FormInput, unknown, FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      serviceAreaId: "",
      address: "",
      preferredDate: "",
      preferredTimeSlot: "MORNING",
      instructions: "",
      items: [{ categoryId: "", estimatedWeightKg: 1, description: "" }],
    },
  });

  const { fields, append, remove } = useFieldArray({ control: form.control, name: "items" });
  const watchedItems = form.watch("items");

  const estimatedFee = useMemo(() => {
    return (watchedItems ?? []).reduce((sum, item) => {
      const category = categories.find((entry) => entry._id === item.categoryId);
      const weight = Number(item.estimatedWeightKg) || 0;
      return sum + (category ? category.pricePerKg * weight : 0);
    }, 0);
  }, [watchedItems, categories]);

  const onSubmit = async (values: FormValues) => {
    if (values.items.some((item) => new Date(values.preferredDate) < new Date(new Date().toDateString()))) {
      form.setError("preferredDate", { message: "Choose today or a later date" });
      return;
    }
    try {
      const payload = {
        serviceAreaId: values.serviceAreaId,
        items: values.items.map((item) => ({
          categoryId: item.categoryId,
          estimatedWeightKg: item.estimatedWeightKg,
          description: item.description || undefined,
        })),
        pickup: {
          address: values.address,
          preferredDate: new Date(`${values.preferredDate}T09:00:00`).toISOString(),
          preferredTimeSlot: values.preferredTimeSlot,
          instructions: values.instructions || undefined,
        },
      };
      const result = await apiPost<CollectionRequest>("/requests", payload);
      toast.success("Pickup request created");
      router.push(`/dashboard/requests/${result.data._id}`);
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  if (categoriesQuery.error || areasQuery.error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load the pickup form</AlertTitle>
        <AlertDescription>
          {((categoriesQuery.error || areasQuery.error) as Error).message}
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <>
      <PageHeader
        title="Request a pickup"
        description="Tell us what you have and when we should come. You can add more than one waste type."
      />

      {categoriesQuery.isLoading || areasQuery.isLoading ? (
        <div className="flex items-center gap-2 text-muted-foreground">
          <Spinner />
          Loading categories and service areas…
        </div>
      ) : categories.length === 0 || (areasQuery.data?.length ?? 0) === 0 ? (
        <Alert>
          <AlertTitle>Pickup booking is not ready yet</AlertTitle>
          <AlertDescription>
            CleanLoop needs at least one active waste category and one active service area before you
            can book a pickup. Please check back soon.
          </AlertDescription>
        </Alert>
      ) : (
        <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Waste items</CardTitle>
              <CardDescription>Pick a category and estimate how much you have.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {fields.map((field, index) => {
                const itemErrors = form.formState.errors.items?.[index];
                return (
                  <div key={field.id} className="grid gap-3 rounded-xl border p-4 sm:grid-cols-12">
                    <div className="sm:col-span-5">
                      <Field data-invalid={Boolean(itemErrors?.categoryId)}>
                        <FieldLabel htmlFor={`items.${index}.categoryId`}>Category</FieldLabel>
                        <Controller
                          control={form.control}
                          name={`items.${index}.categoryId`}
                          render={({ field: controllerField }) => (
                            <Select value={controllerField.value} onValueChange={controllerField.onChange}>
                              <SelectTrigger id={`items.${index}.categoryId`} className="w-full">
                                <SelectValue placeholder="Select category" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectGroup>
                                  {categories.map((category) => (
                                    <SelectItem key={category._id} value={category._id}>
                                      {category.name} — {formatTaka(category.pricePerKg)}/kg
                                    </SelectItem>
                                  ))}
                                </SelectGroup>
                              </SelectContent>
                            </Select>
                          )}
                        />
                        <FieldError errors={itemErrors?.categoryId ? [itemErrors.categoryId] : undefined} />
                      </Field>
                    </div>
                    <div className="sm:col-span-3">
                      <Field data-invalid={Boolean(itemErrors?.estimatedWeightKg)}>
                        <FieldLabel htmlFor={`items.${index}.estimatedWeightKg`}>Weight (kg)</FieldLabel>
                        <Input
                          id={`items.${index}.estimatedWeightKg`}
                          type="number"
                          min="0.1"
                          step="0.1"
                          aria-invalid={Boolean(itemErrors?.estimatedWeightKg)}
                          {...form.register(`items.${index}.estimatedWeightKg`)}
                        />
                        <FieldError
                          errors={itemErrors?.estimatedWeightKg ? [itemErrors.estimatedWeightKg] : undefined}
                        />
                      </Field>
                    </div>
                    <div className="sm:col-span-3">
                      <Field>
                        <FieldLabel htmlFor={`items.${index}.description`}>Note (optional)</FieldLabel>
                        <Input
                          id={`items.${index}.description`}
                          placeholder="e.g. old newspapers"
                          {...form.register(`items.${index}.description`)}
                        />
                      </Field>
                    </div>
                    <div className="flex items-end sm:col-span-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Remove item ${index + 1}`}
                        disabled={fields.length === 1}
                        onClick={() => remove(index)}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  </div>
                );
              })}
              {form.formState.errors.items?.root ? (
                <p className="text-sm text-destructive">{form.formState.errors.items.root.message}</p>
              ) : null}
              <div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => append({ categoryId: "", estimatedWeightKg: 1, description: "" })}
                >
                  <Plus data-icon="inline-start" />
                  Add another item
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Pickup details</CardTitle>
              <CardDescription>Where and when should our operator come?</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <Field className="sm:col-span-2" data-invalid={Boolean(form.formState.errors.address)}>
                <FieldLabel htmlFor="address">Pickup address</FieldLabel>
                <Input
                  id="address"
                  autoComplete="street-address"
                  placeholder="House, road, area"
                  aria-invalid={Boolean(form.formState.errors.address)}
                  {...form.register("address")}
                />
                <FieldError errors={form.formState.errors.address ? [form.formState.errors.address] : undefined} />
              </Field>
              <Field data-invalid={Boolean(form.formState.errors.serviceAreaId)}>
                <FieldLabel htmlFor="serviceAreaId">Service area</FieldLabel>
                <Controller
                  control={form.control}
                  name="serviceAreaId"
                  render={({ field: controllerField }) => (
                    <Select value={controllerField.value} onValueChange={controllerField.onChange}>
                      <SelectTrigger id="serviceAreaId" className="w-full">
                        <SelectValue placeholder="Select your area" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {(areasQuery.data ?? []).map((area) => (
                            <SelectItem key={area._id} value={area._id}>
                              {area.name}, {area.city}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldError
                  errors={form.formState.errors.serviceAreaId ? [form.formState.errors.serviceAreaId] : undefined}
                />
              </Field>
              <Field data-invalid={Boolean(form.formState.errors.preferredDate)}>
                <FieldLabel htmlFor="preferredDate">Preferred date</FieldLabel>
                <Input
                  id="preferredDate"
                  type="date"
                  aria-invalid={Boolean(form.formState.errors.preferredDate)}
                  {...form.register("preferredDate")}
                />
                <FieldError
                  errors={form.formState.errors.preferredDate ? [form.formState.errors.preferredDate] : undefined}
                />
              </Field>
              <Field data-invalid={Boolean(form.formState.errors.preferredTimeSlot)}>
                <FieldLabel htmlFor="preferredTimeSlot">Preferred time slot</FieldLabel>
                <Controller
                  control={form.control}
                  name="preferredTimeSlot"
                  render={({ field: controllerField }) => (
                    <Select value={controllerField.value} onValueChange={controllerField.onChange}>
                      <SelectTrigger id="preferredTimeSlot" className="w-full">
                        <SelectValue placeholder="Select a time slot" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {Object.entries(TIME_SLOT_LABELS).map(([value, label]) => (
                            <SelectItem key={value} value={value}>
                              {label}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldError
                  errors={
                    form.formState.errors.preferredTimeSlot
                      ? [form.formState.errors.preferredTimeSlot]
                      : undefined
                  }
                />
              </Field>
              <Field className="sm:col-span-2">
                <FieldLabel htmlFor="instructions">Instructions for the operator (optional)</FieldLabel>
                <Textarea
                  id="instructions"
                  rows={3}
                  placeholder="Gate code, floor, or anything we should know"
                  {...form.register("instructions")}
                />
              </Field>
            </CardContent>
          </Card>

          <div className="flex flex-col items-start justify-between gap-4 rounded-xl border bg-card p-5 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm text-muted-foreground">Estimated fee</p>
              <p className="text-2xl font-semibold">{formatTaka(estimatedFee)}</p>
              <p className="text-xs text-muted-foreground">
                Final fee is based on the actual weight we collect.
              </p>
            </div>
            <Button type="submit" size="lg" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? "Submitting…" : "Submit pickup request"}
            </Button>
          </div>
        </form>
      )}
    </>
  );
}
