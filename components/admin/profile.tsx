"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { Save } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { endpoints } from "@/lib/endpoints";
import { unwrapOne } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { QueryError } from "@/components/admin/list-tools";
import { Skeleton } from "@/components/ui/skeleton";

const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(80, "Name must be at most 80 characters"),
  image: z
    .string()
    .trim()
    .max(500, "Image URL must be at most 500 characters")
    .refine((value) => value === "" || /^https?:\/\/\S+$/.test(value), "Enter a valid image URL"),
  phone: z.string().trim().max(40, "Phone must be at most 40 characters"),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

interface ProfileData {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  phone?: string | null;
  role: string;
  status: string;
  createdAt?: string;
}

/**
 * Admin profile: view and update display name, avatar URL and phone number.
 * Role, status and email are read-only — the server strips them from any
 * update payload.
 */
export function AdminProfile() {
  const queryClient = useQueryClient();
  const { data: session, refetch: refetchSession } = authClient.useSession();

  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["users", "profile"],
    queryFn: () =>
      api.get(endpoints.users.me).then((res) => unwrapOne<ProfileData>(res)),
  });

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isDirty },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: "", image: "", phone: "" },
    mode: "onBlur",
  });

  useEffect(() => {
    if (data) {
      reset({
        name: data.name ?? "",
        image: data.image ?? "",
        phone: data.phone ?? "",
      });
    }
  }, [data, reset]);

  const imageValue = watch("image");

  const mutation = useMutation({
    mutationFn: (values: ProfileFormValues) =>
      api.patch(
        endpoints.users.updateProfile,
        {
          name: values.name.trim(),
          image: values.image.trim(),
          phone: values.phone.trim(),
        },
        { redirectOn403: false },
      ),
    onSuccess: () => {
      toast.success("Profile updated");
      void queryClient.invalidateQueries({ queryKey: ["users", "profile"] });
      // Refresh the session (bypassing better-auth's 5-minute cookie cache)
      // so the header dropdown shows the new name/avatar immediately.
      void refetchSession({ query: { disableCookieCache: true } });
    },
  });

  const onSubmit = handleSubmit((values) => mutation.mutate(values));

  if (isPending) {
    return (
      <div className="grid gap-6 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
        <Skeleton className="h-64 rounded-xl" />
        <Skeleton className="h-80 rounded-xl" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <QueryError
        title="We couldn't load your profile"
        description="The profile service didn't respond. Try again in a moment."
        onRetry={() => void refetch()}
      />
    );
  }

  const initials = (data.name || "?").charAt(0).toUpperCase();

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
      {/* Read-only account card */}
      <aside className="h-fit rounded-xl border border-border bg-card p-5 shadow-soft">
        <span className="flex size-16 items-center justify-center overflow-hidden rounded-full bg-burgundy-700 font-display text-2xl font-bold text-cream-50">
          {data.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={data.image} alt="" className="h-full w-full object-cover" />
          ) : (
            initials
          )}
        </span>
        <h2 className="mt-3 font-display text-lg font-semibold text-ink-900">{data.name}</h2>
        <p className="break-all text-sm text-muted-foreground">{data.email}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Badge variant="outline" className="capitalize">
            {data.role}
          </Badge>
          <StatusBadge status={data.status} />
        </div>
        {data.createdAt ? (
          <p className="mt-4 text-xs text-ink-400">Member since {formatDate(data.createdAt)}</p>
        ) : null}
        <p className="mt-4 rounded-lg bg-cream-100 p-3 text-xs text-muted-foreground">
          Email, role and account status are managed by the platform and can&apos;t be
          changed here.
        </p>
      </aside>

      {/* Edit form */}
      <section className="rounded-xl border border-border bg-card p-5 shadow-soft sm:p-6">
        <div>
          <h2 className="font-display text-lg font-semibold text-ink-900">Profile settings</h2>
          <p className="text-sm text-muted-foreground">
            How you appear across the admin dashboard.
          </p>
        </div>

        <form onSubmit={onSubmit} className="mt-5 max-w-lg space-y-4" noValidate>
          <Field label="Full name" htmlFor="pf-name" error={errors.name?.message} required>
            <Input id="pf-name" autoComplete="name" {...register("name")} />
          </Field>

          <Field
            label="Profile image URL"
            htmlFor="pf-image"
            error={errors.image?.message}
            hint="Paste a direct image link — shown as your avatar."
          >
            <Input id="pf-image" type="url" placeholder="https://example.com/avatar.jpg" {...register("image")} />
          </Field>

          {imageValue?.trim() && /^https?:\/\/\S+$/.test(imageValue.trim()) ? (
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imageValue.trim()}
                alt=""
                className="size-10 rounded-full object-cover"
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
              />
              <span className="text-xs text-muted-foreground">Preview</span>
            </div>
          ) : null}

          <Field
            label="Phone"
            htmlFor="pf-phone"
            error={errors.phone?.message}
            hint="Optional — contact number for platform notices."
          >
            <Input id="pf-phone" type="tel" autoComplete="tel" placeholder="+8801…" {...register("phone")} />
          </Field>

          <div className="flex items-center gap-3 pt-1">
            <Button type="submit" disabled={mutation.isPending || !isDirty}>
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
            <Button
              type="button"
              variant="outline"
              disabled={mutation.isPending || !isDirty}
              onClick={() =>
                reset({ name: data.name ?? "", image: data.image ?? "", phone: data.phone ?? "" })
              }
            >
              Discard
            </Button>
            {session?.user ? (
              <span className="text-xs text-muted-foreground">
                Signed in as {session.user.email}
              </span>
            ) : null}
          </div>
        </form>
      </section>
    </div>
  );
}
