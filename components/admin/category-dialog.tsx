"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { endpoints } from "@/lib/endpoints";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Field } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(80, "Name must be at most 80 characters"),
  description: z.string().trim().max(500, "Description must be at most 500 characters"),
  image: z
    .string()
    .trim()
    .max(500, "Image URL must be at most 500 characters")
    .refine((value) => value === "" || /^https?:\/\/\S+$/.test(value), "Enter a valid image URL"),
  icon: z
    .string()
    .trim()
    .max(500, "Icon URL must be at most 500 characters")
    .refine((value) => value === "" || /^https?:\/\/\S+$/.test(value), "Enter a valid icon URL"),
});

type CategoryFormValues = z.infer<typeof categorySchema>;

/** Seeds store lucide icon names (e.g. "rings") in `icon`; only real URLs
 * belong in the URL input, and non-URL originals survive an edit untouched. */
function isImageUrl(value?: string) {
  return Boolean(value && /^(https?:\/\/|\/|data:)/.test(value));
}

export interface CategoryRow {
  id: string;
  name: string;
  description?: string;
  image?: string;
  icon?: string;
}

/** Create/edit dialog for platform food categories. */
export function CategoryDialog({
  open,
  category,
  onOpenChange,
}: {
  open: boolean;
  /** Null = create mode. */
  category: CategoryRow | null;
  onOpenChange: (open: boolean) => void;
}) {
  const queryClient = useQueryClient();
  const isEdit = Boolean(category);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: "", description: "", image: "", icon: "" },
    mode: "onBlur",
  });

  useEffect(() => {
    if (!open) {
      reset();
      return;
    }
    if (category) {
      reset({
        name: category.name,
        description: category.description ?? "",
        image: category.image ?? "",
        icon: isImageUrl(category.icon) ? category.icon : "",
      });
    } else {
      reset({ name: "", description: "", image: "", icon: "" });
    }
  }, [open, category, reset]);

  const mutation = useMutation({
    mutationFn: (values: CategoryFormValues) => {
      const payload = {
        name: values.name.trim(),
        description: values.description.trim(),
        image: values.image.trim(),
        // Keep a seeded non-URL icon name when the URL field is left empty.
        icon:
          values.icon.trim() ||
          (category && !isImageUrl(category.icon) ? category.icon : ""),
      };
      return isEdit
        ? api.patch(endpoints.admin.updateCategory(category!.id), payload, { redirectOn403: false })
        : api.post(endpoints.admin.createCategory, payload, { redirectOn403: false });
    },
    onSuccess: () => {
      toast.success(isEdit ? "Category updated" : "Category created");
      onOpenChange(false);
      void queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
  });

  const onSubmit = handleSubmit((values) => mutation.mutate(values));

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit category" : "Create a category"}</DialogTitle>
          <DialogDescription>
            Categories group packages on the browse page — e.g. Wedding, Corporate, BBQ.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <Field label="Name" htmlFor="cat-name" error={errors.name?.message} required>
            <Input id="cat-name" placeholder="e.g. Wedding" {...register("name")} />
          </Field>

          <Field
            label="Description"
            htmlFor="cat-description"
            error={errors.description?.message}
            hint="Optional — shown under the category on the browse page."
          >
            <Textarea id="cat-description" rows={3} placeholder="What this category covers…" {...register("description")} />
          </Field>

          <Field label="Image URL" htmlFor="cat-image" error={errors.image?.message} hint="Optional banner image.">
            <Input id="cat-image" type="url" placeholder="https://example.com/image.jpg" {...register("image")} />
          </Field>

          <Field label="Icon URL" htmlFor="cat-icon" error={errors.icon?.message} hint="Optional small icon.">
            <Input id="cat-icon" type="url" placeholder="https://example.com/icon.png" {...register("icon")} />
          </Field>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={mutation.isPending}>
              Cancel
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? (
                <>
                  <Spinner className="mr-2 size-4" /> Saving…
                </>
              ) : isEdit ? (
                "Save changes"
              ) : (
                "Create category"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
