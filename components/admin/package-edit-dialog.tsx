"use client";

import { useEffect } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { Plus, Save, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { endpoints } from "@/lib/endpoints";
import { unwrapList, type Category } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input, Textarea, Select } from "@/components/ui/input";
import { Field } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { ImageListField } from "@/components/manager/image-list-field";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { AdminPackage } from "@/components/admin/package-detail-dialog";

/** Mirrors the server's FOOD_CATEGORIES enum in packages/schemas.js. */
const FOOD_CATEGORIES = [
  "Appetizer",
  "Main Course",
  "Dessert",
  "Beverage",
  "Salad",
  "Soup",
  "Snack",
  "Side Dish",
] as const;

const packageEditSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(120, "Name must be at most 120 characters"),
  description: z
    .string()
    .trim()
    .min(10, "Describe the package in at least 10 characters")
    .max(2000, "Description must be at most 2000 characters"),
  categoryId: z.string().min(1, "Pick a category"),
  pricePerPerson: z
    .number({ message: "Enter a price per person" })
    .min(1, "Price must be at least ৳1")
    .max(1000000, "Price must be at most ৳1,000,000"),
  minGuests: z
    .number({ message: "Enter the minimum guest count" })
    .int("Guests must be a whole number")
    .min(1, "Minimum is 1 guest"),
  status: z.enum(["published", "hidden"]),
  additionalInfo: z.string().trim().max(2000, "Must be at most 2000 characters"),
  images: z.array(z.object({ url: z.string().trim().max(500) })).max(10),
  menuItems: z
    .array(
      z.object({
        name: z.string().trim().min(1, "Item name is required").max(120),
        description: z.string().trim().max(500),
        foodCategory: z.enum(FOOD_CATEGORIES, { message: "Pick a course" }),
      }),
    )
    .min(1, "Add at least one menu item")
    .max(100),
});

type PackageEditValues = z.infer<typeof packageEditSchema>;

/**
 * Admin package edit form. Unlike the manager PackageForm this maps menu
 * items to the server's `foodCategory` enum (the manager form sends
 * `category`, which the server strips — a pre-existing bug).
 */
export function PackageEditDialog({
  pkg,
  onOpenChange,
}: {
  pkg: AdminPackage | null;
  onOpenChange: (open: boolean) => void;
}) {
  const queryClient = useQueryClient();

  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: () =>
      api.get(endpoints.categories.list()).then((res) => unwrapList<Category>(res).items),
    staleTime: 5 * 60 * 1000,
  });

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<PackageEditValues>({
    resolver: zodResolver(packageEditSchema),
    defaultValues: {
      name: "",
      description: "",
      categoryId: "",
      pricePerPerson: 0,
      minGuests: 1,
      status: "published",
      additionalInfo: "",
      images: [],
      menuItems: [{ name: "", description: "", foodCategory: "Main Course" }],
    },
    mode: "onBlur",
  });

  // Load the package's current values whenever a different one opens.
  useEffect(() => {
    if (!pkg) return;
    reset({
      name: pkg.name,
      description: pkg.description,
      categoryId: pkg.categoryId,
      pricePerPerson: pkg.pricePerPerson,
      minGuests: pkg.minGuests,
      status: pkg.status === "hidden" ? "hidden" : "published",
      additionalInfo: pkg.additionalInfo ?? "",
      images: (pkg.images?.length ? pkg.images : pkg.image ? [pkg.image] : []).map((url) => ({ url })),
      menuItems:
        pkg.menuItems && pkg.menuItems.length > 0
          ? pkg.menuItems.map((item) => ({
              name: item.name,
              description: item.description ?? "",
              foodCategory: (FOOD_CATEGORIES as readonly string[]).includes(item.foodCategory)
                ? (item.foodCategory as (typeof FOOD_CATEGORIES)[number])
                : "Main Course",
            }))
          : [{ name: "", description: "", foodCategory: "Main Course" as const }],
    });
  }, [pkg, reset]);

  const menuFields = useFieldArray({ control, name: "menuItems" });
  const imagesValue = watch("images");

  const mutation = useMutation({
    mutationFn: (values: PackageEditValues) =>
      api.patch(
        endpoints.admin.updatePackage(pkg!.id),
        {
          name: values.name.trim(),
          description: values.description.trim(),
          categoryId: values.categoryId,
          pricePerPerson: values.pricePerPerson,
          minGuests: values.minGuests,
          status: values.status,
          additionalInfo: values.additionalInfo.trim(),
          images: values.images.map((image) => image.url).filter(Boolean),
          menuItems: values.menuItems.map((item) => ({
            name: item.name.trim(),
            description: item.description.trim(),
            foodCategory: item.foodCategory,
          })),
        },
        { redirectOn403: false },
      ),
    onSuccess: () => {
      toast.success("Package updated");
      onOpenChange(false);
      void queryClient.invalidateQueries({ queryKey: ["admin", "packages"] });
      void queryClient.invalidateQueries({ queryKey: ["admin", "package"] });
    },
  });

  const onSubmit = handleSubmit((values) => mutation.mutate(values));

  return (
    <Dialog
      open={Boolean(pkg)}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) reset();
      }}
    >
      <DialogContent size="lg">
        <DialogHeader>
          <DialogTitle>Edit package</DialogTitle>
          <DialogDescription>
            Update pricing, visibility, photos and the menu for {pkg?.name}.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-5" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Package name"
              htmlFor="pe-name"
              error={errors.name?.message}
              required
              className="sm:col-span-2"
            >
              <Input id="pe-name" placeholder="e.g. Royal Wedding Buffet" {...register("name")} />
            </Field>

            <Field
              label="Description"
              htmlFor="pe-description"
              error={errors.description?.message}
              required
              className="sm:col-span-2"
            >
              <Textarea id="pe-description" rows={3} {...register("description")} />
            </Field>

            <Field label="Category" htmlFor="pe-category" error={errors.categoryId?.message} required>
              <Select id="pe-category" {...register("categoryId")}>
                <option value="">Select a category</option>
                {(categories ?? []).map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </Select>
            </Field>

            <Field label="Visibility" htmlFor="pe-status" error={errors.status?.message}>
              <Select id="pe-status" {...register("status")}>
                <option value="published">Published (visible)</option>
                <option value="hidden">Hidden</option>
              </Select>
            </Field>

            <Field
              label="Price per person (৳)"
              htmlFor="pe-price"
              error={errors.pricePerPerson?.message}
              required
            >
              <Input
                id="pe-price"
                type="number"
                inputMode="decimal"
                min={1}
                {...register("pricePerPerson", { valueAsNumber: true })}
              />
            </Field>

            <Field label="Min guests" htmlFor="pe-min" error={errors.minGuests?.message} required>
              <Input
                id="pe-min"
                type="number"
                inputMode="numeric"
                min={1}
                {...register("minGuests", { valueAsNumber: true })}
              />
            </Field>

            <Field
              label="Good to know"
              htmlFor="pe-info"
              error={errors.additionalInfo?.message}
              hint="Optional — service hours, exclusions…"
              className="sm:col-span-2"
            >
              <Textarea id="pe-info" rows={2} {...register("additionalInfo")} />
            </Field>
          </div>

          {/* Gallery */}
          <div>
            <ImageListField
              value={imagesValue ?? []}
              onChange={(next) => setValue("images", next, { shouldDirty: true })}
            />
            {errors.images ? (
              <p role="alert" className="mt-2 text-xs font-medium text-destructive">
                {errors.images.message as string}
              </p>
            ) : null}
          </div>

          {/* Menu builder */}
          <section>
            <div className="flex items-center justify-between gap-3">
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-400">Menu</h4>
                <p className="text-xs text-muted-foreground">Every dish customers receive.</p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  menuFields.append({ name: "", description: "", foodCategory: "Main Course" })
                }
              >
                <Plus className="mr-1.5 size-3.5" /> Add item
              </Button>
            </div>

            {errors.menuItems?.root || errors.menuItems?.message ? (
              <p role="alert" className="mt-2 text-xs font-medium text-destructive">
                {(errors.menuItems.root?.message ?? errors.menuItems.message) as string}
              </p>
            ) : null}

            <div className="mt-3 space-y-3">
              {menuFields.fields.map((field, index) => (
                <div key={field.id} className="rounded-lg border border-border bg-cream-50 p-3.5">
                  <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_10rem]">
                    <Field
                      label="Dish name"
                      htmlFor={`pe-item-${index}-name`}
                      error={errors.menuItems?.[index]?.name?.message}
                      required
                    >
                      <Input
                        id={`pe-item-${index}-name`}
                        placeholder="e.g. Chicken Roast"
                        {...register(`menuItems.${index}.name`)}
                      />
                    </Field>
                    <Field
                      label="Course"
                      htmlFor={`pe-item-${index}-course`}
                      error={errors.menuItems?.[index]?.foodCategory?.message}
                      required
                    >
                      <Select id={`pe-item-${index}-course`} {...register(`menuItems.${index}.foodCategory`)}>
                        {FOOD_CATEGORIES.map((course) => (
                          <option key={course} value={course}>
                            {course}
                          </option>
                        ))}
                      </Select>
                    </Field>
                  </div>
                  <div className="mt-2 flex items-end gap-2">
                    <Field
                      label="Preparation note"
                      htmlFor={`pe-item-${index}-desc`}
                      error={errors.menuItems?.[index]?.description?.message}
                      className="flex-1"
                    >
                      <Input
                        id={`pe-item-${index}-desc`}
                        placeholder="Short description (optional)"
                        {...register(`menuItems.${index}.description`)}
                      />
                    </Field>
                    <button
                      type="button"
                      aria-label={`Remove item ${index + 1}`}
                      onClick={() => menuFields.remove(index)}
                      disabled={menuFields.fields.length === 1}
                      className="mb-0.5 rounded-md border border-border bg-card p-2 text-destructive transition-colors hover:bg-red-50 disabled:opacity-40"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={mutation.isPending}>
              Cancel
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? (
                <>
                  <Spinner className="mr-2 size-4" /> Saving…
                </>
              ) : (
                <>
                  <Save className="mr-1.5 size-4" /> Save changes
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
