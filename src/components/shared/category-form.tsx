"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { API_URL, apiPatch, apiPost } from "@/lib/api-client";
import { getAuthToken } from "@/lib/auth-client";
import type { WasteCategory } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Controller } from "react-hook-form";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  slug: z.string().optional(),
  description: z.string().min(5, "Description must be at least 5 characters"),
  pricePerKg: z.coerce.number().min(0, "Price cannot be negative"),
  acceptedExamples: z.string().optional(),
  status: z.enum(["ACTIVE", "INACTIVE"]),
  imageUrl: z.string().url("Enter a valid image URL").or(z.literal("")),
});

type FormInput = z.input<typeof schema>;
type FormValues = z.output<typeof schema>;

async function uploadToCloudinary(file: File, folder: string) {
  const signatureResponse = await apiPost<{
    cloudName: string;
    apiKey: string;
    timestamp: number;
    folder: string;
    signature: string;
  }>("/uploads/signature", { folder });

  const { cloudName, apiKey, timestamp, folder: signedFolder, signature } = signatureResponse.data;
  const formData = new FormData();
  formData.append("file", file);
  formData.append("api_key", apiKey);
  formData.append("timestamp", String(timestamp));
  formData.append("folder", signedFolder);
  formData.append("signature", signature);
  const upload = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: "POST",
    body: formData,
  });
  const result = await upload.json();
  if (!upload.ok || !result.secure_url) {
    throw new Error(result?.error?.message || "Image upload failed");
  }
  return { url: String(result.secure_url), publicId: String(result.public_id) };
}

export function CategoryForm({ category }: { category?: WasteCategory }) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const isEdit = Boolean(category);

  const form = useForm<FormInput, unknown, FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: category?.name ?? "",
      slug: category?.slug ?? "",
      description: category?.description ?? "",
      pricePerKg: category?.pricePerKg ?? 0,
      acceptedExamples: category?.acceptedExamples?.join(", ") ?? "",
      status: category?.status ?? "ACTIVE",
      imageUrl: category?.image?.url ?? "",
    },
  });

  const onSubmit = async (values: FormValues) => {
    try {
      if (!isEdit && !file && !values.imageUrl) {
        form.setError("imageUrl", { message: "Add an image URL or upload an image" });
        return;
      }
      let image = category?.image;
      if (file) {
        toast.info("Uploading image…");
        image = await uploadToCloudinary(file, "categories");
      } else if (values.imageUrl) {
        image = { url: values.imageUrl, publicId: `external-${Date.now()}` };
      }

      const payload = {
        name: values.name,
        slug: values.slug || undefined,
        description: values.description,
        pricePerKg: values.pricePerKg,
        acceptedExamples: (values.acceptedExamples ?? "")
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        status: values.status,
        image,
      };

      if (isEdit && category) {
        await apiPatch(`/admin/categories/${category._id}`, payload);
        toast.success("Category updated");
      } else {
        await apiPost("/admin/categories", payload);
        toast.success("Category created");
      }
      router.push("/admin/categories");
      router.refresh();
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>{isEdit ? "Edit category" : "New category"}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
          <FieldGroup>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field data-invalid={Boolean(form.formState.errors.name)}>
                <FieldLabel htmlFor="name">Name</FieldLabel>
                <Input id="name" aria-invalid={Boolean(form.formState.errors.name)} {...form.register("name")} />
                <FieldError errors={form.formState.errors.name ? [form.formState.errors.name] : undefined} />
              </Field>
              <Field>
                <FieldLabel htmlFor="slug">Slug (optional)</FieldLabel>
                <Input id="slug" placeholder="auto from name" {...form.register("slug")} />
              </Field>
            </div>
            <Field data-invalid={Boolean(form.formState.errors.description)}>
              <FieldLabel htmlFor="description">Description</FieldLabel>
              <Textarea
                id="description"
                rows={3}
                aria-invalid={Boolean(form.formState.errors.description)}
                {...form.register("description")}
              />
              <FieldError
                errors={form.formState.errors.description ? [form.formState.errors.description] : undefined}
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field data-invalid={Boolean(form.formState.errors.pricePerKg)}>
                <FieldLabel htmlFor="pricePerKg">Price per kg (BDT)</FieldLabel>
                <Input
                  id="pricePerKg"
                  type="number"
                  min="0"
                  step="0.01"
                  aria-invalid={Boolean(form.formState.errors.pricePerKg)}
                  {...form.register("pricePerKg")}
                />
                <FieldError
                  errors={form.formState.errors.pricePerKg ? [form.formState.errors.pricePerKg] : undefined}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="status">Status</FieldLabel>
                <Controller
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger id="status" className="w-full">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectItem value="ACTIVE">Active</SelectItem>
                          <SelectItem value="INACTIVE">Inactive</SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  )}
                />
              </Field>
            </div>
            <Field>
              <FieldLabel htmlFor="acceptedExamples">Accepted examples</FieldLabel>
              <Input
                id="acceptedExamples"
                placeholder="Newspaper, cardboard, office paper"
                {...form.register("acceptedExamples")}
              />
              <FieldDescription>Separate examples with commas.</FieldDescription>
            </Field>
            <Field data-invalid={Boolean(form.formState.errors.imageUrl)}>
              <FieldLabel htmlFor="imageUrl">Image URL</FieldLabel>
              <Input
                id="imageUrl"
                placeholder="https://res.cloudinary.com/…"
                aria-invalid={Boolean(form.formState.errors.imageUrl)}
                {...form.register("imageUrl")}
              />
              <FieldError errors={form.formState.errors.imageUrl ? [form.formState.errors.imageUrl] : undefined} />
              <FieldDescription>
                Or upload an image file (uses your Cloudinary signed upload). API: {API_URL}
              </FieldDescription>
              <Input
                type="file"
                accept="image/*"
                onChange={(event) => setFile(event.target.files?.[0] ?? null)}
                aria-label="Upload category image"
              />
            </Field>
            <div className="flex gap-2">
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? "Saving…" : isEdit ? "Save changes" : "Create category"}
              </Button>
              <Button type="button" variant="outline" onClick={() => router.push("/admin/categories")}>
                Cancel
              </Button>
            </div>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}

export async function fetchCategory(categoryId: string) {
  const { apiGet } = await import("@/lib/api-client");
  return (await apiGet<WasteCategory>(`/categories/${categoryId}`)).data;
}

export { getAuthToken };
