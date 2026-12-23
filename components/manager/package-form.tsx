"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { useForm, useFieldArray, type FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { ArrowDown, ArrowUp, Plus, Save, Trash2, X } from "lucide-react";
import toast from "react-hot-toast";
import { api, ApiError } from "@/lib/api";
import { endpoints } from "@/lib/endpoints";
import { unwrapList, type Category, type Package } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input, Textarea, Select } from "@/components/ui/input";
import { Field } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { ImageListField } from "@/components/manager/image-list-field";
import { cn } from "@/lib/utils";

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

const packageSchema = z.object({
  name: z
    .string()
    .min(3, "Give the package a name (at least 3 characters)")
    .max(120, "Name must be at most 120 characters"),
  description: z
    .string()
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
  maxGuests: z
    .number({ message: "Maximum guests must be a number" })
    .int("Guests must be a whole number")
    .min(1, "Maximum must be at least 1")
    .optional(),
  images: z
    .array(z.object({ url: z.string().trim().max(500, "Image URL must be at most 500 characters") }))
    .max(10, "Up to 10 photos"),
  menuItems: z
    .array(
      z.object({
        name: z
          .string()
          .min(1, "Item name is required")
          .max(120, "Item name must be at most 120 characters"),
        description: z.string().max(500, "Must be at most 500 characters").optional(),
        category: z.enum(FOOD_CATEGORIES, { message: "Pick a course" }),
      }),
    )
    .min(1, "Add at least one menu item")
    .max(100),
  info: z.array(z.object({ text: z.string().max(2000, "Must be at most 2000 characters") })),
  featured: z.boolean(),
  status: z.enum(["published", "hidden"]),
});

type PackageFormValues = z.infer<typeof packageSchema>;

function infoLinesToArray(info: Package["info"]): { text: string }[] {
  if (Array.isArray(info)) return info.map((text) => ({ text }));
  if (typeof info === "string" && info) {
    return info
      .split("\n")
      .filter(Boolean)
      .map((text) => ({ text }));
  }
  return [];
}

/** Map a server validation path onto this form's field names. */
function serverFieldToForm(field: string): FieldPath<PackageFormValues> {
  const path = field
    .replace(/^menuItems\.(\d+)\.foodCategory$/, "menuItems.$1.category")
    .replace(/^additionalInfo$/, "info");
  return path as FieldPath<PackageFormValues>;
}

/**
 * Create/edit form for a catering package, including the embedded
 * drag-free menu builder (add / reorder / remove items inline).
 */
export function PackageForm({
  mode,
  initial,
}: {
  mode: "create" | "edit";
  initial?: Package;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: () =>
      api
        .get(endpoints.categories.list())
        .then((res) => unwrapList<Category>(res).items),
    staleTime: 5 * 60 * 1000,
  });

  const defaultValues = useMemo<PackageFormValues>(
    () => ({
      name: initial?.name ?? "",
      description: initial?.description ?? "",
      categoryId:
        (typeof initial?.category === "object"
          ? initial.category?.id
          : initial?.categoryId) ?? "",
      pricePerPerson: initial?.pricePerPerson ?? 0,
      minGuests: initial?.minGuests ?? 10,
      maxGuests: initial?.maxGuests ?? undefined,
      images: (initial?.images?.length
        ? initial.images
        : initial?.image
          ? [initial.image]
          : []
      ).map((url) => ({ url })),
      menuItems:
        initial?.menuItems && initial.menuItems.length > 0
          ? initial.menuItems.map((item) => {
              const course = item.foodCategory ?? item.category ?? "";
              return {
                name: item.name,
                description: item.description ?? "",
                category: (FOOD_CATEGORIES as readonly string[]).includes(course)
                  ? (course as (typeof FOOD_CATEGORIES)[number])
                  : "Main Course",
              };
            })
          : [{ name: "", description: "", category: "Main Course" as const }],
      info: infoLinesToArray(initial?.additionalInfo ?? initial?.info),
      featured: Boolean(initial?.featured || initial?.isFeatured),
      status: initial?.status === "hidden" ? "hidden" : "published",
    }),
    [initial],
  );

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    setError,
    formState: { errors },
  } = useForm<PackageFormValues>({
    resolver: zodResolver(packageSchema),
    defaultValues,
    mode: "onBlur",
  });

  const menuFields = useFieldArray({ control, name: "menuItems" });
  const infoFields = useFieldArray({ control, name: "info" });
  const imageValue = watch("images");
  const featured = watch("featured");

  const mutation = useMutation({
    mutationFn: (values: PackageFormValues) => {
      const payload = {
        name: values.name.trim(),
        description: values.description.trim(),
        categoryId: values.categoryId,
        pricePerPerson: values.pricePerPerson,
        minGuests: values.minGuests,
        maxGuests: values.maxGuests ?? null,
        images: values.images.map((image) => image.url).filter(Boolean),
        menuItems: values.menuItems.map((item) => ({
          name: item.name.trim(),
          description: item.description?.trim() || undefined,
          foodCategory: item.category,
        })),
        additionalInfo:
          values.info.map((line) => line.text.trim()).filter(Boolean).join("\n") || undefined,
        featured: values.featured,
        status: values.status,
      };

      return mode === "create"
        ? api.post(endpoints.packages.create, payload, { redirectOn403: false })
        : api.patch(
            endpoints.packages.update(initial!.id ?? initial!._id!),
            payload,
            { redirectOn403: false },
          );
    },
    onSuccess: () => {
      toast.success(
        mode === "create" ? "Package created" : "Package updated",
      );
      void queryClient.invalidateQueries({ queryKey: ["packages"] });
      router.push("/dashboard/manager/packages");
    },
    onError: (error) => {
      // Surface the server's per-field validation messages next to the inputs.
      // react-hook-form keeps the entered values, so nothing is lost.
      if (error instanceof ApiError && error.errors?.length) {
        for (const { field, message } of error.errors) {
          setError(serverFieldToForm(field), { type: "server", message });
        }
      }
    },
  });

  const moveMenu = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= menuFields.fields.length) return;
    const current = watch("menuItems");
    const swapped = [...current];
    [swapped[index], swapped[target]] = [swapped[target], swapped[index]];
    setValue("menuItems", swapped, { shouldDirty: true });
  };

  const onSubmit = (values: PackageFormValues) => mutation.mutate(values);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
      {/* --- Basics ------------------------------------------------------- */}
      <section className="rounded-xl border border-border bg-card p-5 shadow-soft sm:p-6">
        <h2 className="font-display text-lg font-semibold text-ink-900">
          Package basics
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Package name" htmlFor="pkg-name" error={errors.name?.message} required className="sm:col-span-2">
            <Input
              id="pkg-name"
              placeholder="e.g. Royal Wedding Buffet"
              {...register("name")}
            />
          </Field>

          <Field
            label="Description"
            htmlFor="pkg-description"
            error={errors.description?.message}
            required
            className="sm:col-span-2"
          >
            <Textarea
              id="pkg-description"
              rows={4}
              placeholder="What's included, the experience, service style…"
              {...register("description")}
            />
          </Field>

          <Field label="Category" htmlFor="pkg-category" error={errors.categoryId?.message} required>
            <Select id="pkg-category" {...register("categoryId")}>
              <option value="">Select a category</option>
              {(categories ?? []).map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </Select>
            {(categories ?? []).length === 0 ? (
              <p className="mt-1.5 text-xs text-saffron-700">
                No categories yet — ask an admin to create one.
              </p>
            ) : null}
          </Field>

          <Field label="Status" htmlFor="pkg-status" error={errors.status?.message} hint="Hidden packages are invisible to customers">
            <Select id="pkg-status" {...register("status")}>
              <option value="published">Published (visible)</option>
              <option value="hidden">Hidden</option>
            </Select>
          </Field>

          <Field
            label="Price per person (৳)"
            htmlFor="pkg-price"
            error={errors.pricePerPerson?.message}
            required
          >
            <Input
              id="pkg-price"
              type="number"
              inputMode="decimal"
              min={1}
              {...register("pricePerPerson", { valueAsNumber: true })}
            />
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Min guests" htmlFor="pkg-min" error={errors.minGuests?.message} required>
              <Input
                id="pkg-min"
                type="number"
                inputMode="numeric"
                min={1}
                {...register("minGuests", { valueAsNumber: true })}
              />
            </Field>
            <Field label="Max guests" htmlFor="pkg-max" error={errors.maxGuests?.message} hint="Optional">
              <Input
                id="pkg-max"
                type="number"
                inputMode="numeric"
                min={1}
                {...register("maxGuests", {
                  setValueAs: (value) =>
                    value === "" || value === null || value === undefined
                      ? undefined
                      : Number(value),
                })}
              />
            </Field>
          </div>
        </div>

        <label className="mt-5 flex cursor-pointer items-center gap-3 rounded-lg border border-border bg-cream-50 p-3.5">
          <input
            type="checkbox"
            className="size-4 accent-burgundy-700"
            {...register("featured")}
          />
          <span>
            <span className="block text-sm font-semibold text-ink-900">
              Feature this package
            </span>
            <span className="block text-xs text-muted-foreground">
              Featured packages appear on the home page.
            </span>
          </span>
          {featured ? (
            <span className="ml-auto rounded-full bg-saffron-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-saffron-800">
              Featured
            </span>
          ) : null}
        </label>
      </section>

      {/* --- Gallery ------------------------------------------------------ */}
      <section className="rounded-xl border border-border bg-card p-5 shadow-soft sm:p-6">
        <h2 className="font-display text-lg font-semibold text-ink-900">
          Photos
        </h2>
        <div className="mt-4">
          <ImageListField
            value={imageValue}
            onChange={(next) => setValue("images", next, { shouldDirty: true })}
          />
          {errors.images ? (
            <p role="alert" className="mt-2 text-xs font-medium text-destructive">
              {errors.images.message as string}
            </p>
          ) : null}
        </div>
      </section>

      {/* --- Menu builder ------------------------------------------------- */}
      <section className="rounded-xl border border-border bg-card p-5 shadow-soft sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-ink-900">
              Menu builder
            </h2>
            <p className="text-sm text-muted-foreground">
              Add every dish customers will receive. Reorder with the arrows.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              menuFields.append({ name: "", description: "", category: "Main Course" })
            }
          >
            <Plus className="mr-1.5 size-3.5" /> Add item
          </Button>
        </div>

        {errors.menuItems?.root || errors.menuItems?.message ? (
          <p role="alert" className="mt-3 text-xs font-medium text-destructive">
            {(errors.menuItems.root?.message ?? errors.menuItems.message) as string}
          </p>
        ) : null}

        <div className="mt-4 space-y-3">
          {menuFields.fields.map((field, index) => (
            <div
              key={field.id}
              className="rounded-lg border border-border bg-cream-50 p-4"
            >
              <div className="flex items-start gap-3">
                <span className="mt-2 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-burgundy-700 text-[11px] font-bold text-cream-50">
                  {index + 1}
                </span>

                <div className="min-w-0 flex-1 space-y-3">
                  <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_12rem]">
                    <Field
                      label="Dish name"
                      htmlFor={`menu-${index}-name`}
                      error={errors.menuItems?.[index]?.name?.message}
                    >
                      <Input
                        id={`menu-${index}-name`}
                        placeholder="e.g. Chicken Roast"
                        {...register(`menuItems.${index}.name`)}
                      />
                    </Field>
                    <Field
                      label="Course"
                      htmlFor={`menu-${index}-category`}
                      error={errors.menuItems?.[index]?.category?.message}
                    >
                      <Select
                        id={`menu-${index}-category`}
                        {...register(`menuItems.${index}.category`)}
                      >
                        <option value="">Select course</option>
                        {FOOD_CATEGORIES.map((category) => (
                          <option key={category} value={category}>
                            {category}
                          </option>
                        ))}
                      </Select>
                    </Field>
                  </div>

                  <Field
                    label="Description"
                    htmlFor={`menu-${index}-description`}
                  >
                    <Input
                      id={`menu-${index}-description`}
                      placeholder="Short preparation note (optional)"
                      {...register(`menuItems.${index}.description`)}
                    />
                  </Field>
                </div>

                <div className="flex shrink-0 flex-col gap-1">
                  <button
                    type="button"
                    aria-label={`Move item ${index + 1} up`}
                    onClick={() => moveMenu(index, -1)}
                    disabled={index === 0}
                    className="rounded-md border border-border bg-card p-1.5 text-ink-500 transition-colors hover:text-ink-900 disabled:opacity-40"
                  >
                    <ArrowUp className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Move item ${index + 1} down`}
                    onClick={() => moveMenu(index, 1)}
                    disabled={index === menuFields.fields.length - 1}
                    className="rounded-md border border-border bg-card p-1.5 text-ink-500 transition-colors hover:text-ink-900 disabled:opacity-40"
                  >
                    <ArrowDown className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove item ${index + 1}`}
                    onClick={() => menuFields.remove(index)}
                    disabled={menuFields.fields.length === 1}
                    className="rounded-md border border-border bg-card p-1.5 text-destructive transition-colors hover:bg-red-50 disabled:opacity-40"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* --- Extra info --------------------------------------------------- */}
      <section className="rounded-xl border border-border bg-card p-5 shadow-soft sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-ink-900">
              Good to know
            </h2>
            <p className="text-sm text-muted-foreground">
              Service hours, what&apos;s excluded, dress code… (optional)
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => infoFields.append({ text: "" })}
          >
            <Plus className="mr-1.5 size-3.5" /> Add line
          </Button>
        </div>

        <div className="mt-4 space-y-2">
          {infoFields.fields.map((field, index) => (
            <div key={field.id} className="flex items-center gap-2">
              <Input
                aria-label={`Info line ${index + 1}`}
                placeholder="e.g. Service staff included up to 4 hours"
                {...register(`info.${index}.text`)}
              />
              <button
                type="button"
                aria-label={`Remove info line ${index + 1}`}
                onClick={() => infoFields.remove(index)}
                className="rounded-md border border-border bg-card p-2.5 text-destructive transition-colors hover:bg-red-50"
              >
                <X className="size-4" />
              </button>
            </div>
          ))}
          {infoFields.fields.length === 0 ? (
            <p className="text-sm text-muted-foreground">No extra lines yet.</p>
          ) : null}
          {errors.info ? (
            <p role="alert" className="text-xs font-medium text-destructive">
              {errors.info.message as string}
            </p>
          ) : null}
        </div>
      </section>

      {/* --- Actions ------------------------------------------------------ */}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/dashboard/manager/packages")}
          disabled={mutation.isPending}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? (
            <>
              <Spinner className="mr-2 size-4" /> Saving…
            </>
          ) : (
            <>
              <Save className={cn("mr-2 size-4")} />
              {mode === "create" ? "Create package" : "Save changes"}
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
