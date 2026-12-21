"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { Plus } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { endpoints } from "@/lib/endpoints";
import { unwrapOne } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const managerSchema = z
  .object({
    mode: z.enum(["create", "authorize"]),
    name: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters")
      .max(80, "Name must be at most 80 characters"),
    email: z
      .string()
      .trim()
      .min(1, "Email is required")
      .refine((value) => /^\S+@\S+\.\S+$/.test(value), "Enter a valid email address"),
    password: z.string(),
    phone: z.string().trim().max(40, "Phone must be at most 40 characters"),
    businessName: z.string().trim().max(120, "Business name must be at most 120 characters"),
  })
  .superRefine((values, ctx) => {
    // A brand-new manager account needs credentials; an authorized existing
    // user keeps the login they already have, so no password is required.
    if (values.mode === "create" && values.password.length < 8) {
      ctx.addIssue({
        code: "custom",
        path: ["password"],
        message: "Password must be at least 8 characters",
      });
    }
  });

type ManagerFormValues = z.infer<typeof managerSchema>;

/**
 * Add a catering manager: either create a brand-new account (with a
 * temporary password) or authorize an existing user by email — the server
 * promotes them and keeps their current login.
 */
export function ManagerAddDialog() {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<ManagerFormValues>({
    resolver: zodResolver(managerSchema),
    defaultValues: {
      mode: "create",
      name: "",
      email: "",
      password: "",
      phone: "",
      businessName: "",
    },
    mode: "onBlur",
  });

  const mode = watch("mode");

  const mutation = useMutation({
    mutationFn: (values: ManagerFormValues) => {
      const payload: Record<string, unknown> = {
        name: values.name.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        ...(values.businessName.trim()
          ? { businessInfo: { businessName: values.businessName.trim() } }
          : {}),
        ...(values.mode === "create" ? { password: values.password } : {}),
      };
      return api.post(endpoints.admin.createManager, payload, { redirectOn403: false });
    },
    onSuccess: (res, values) => {
      const result = unwrapOne<{ promoted?: boolean }>(res);
      toast.success(
        result?.promoted
          ? `${values.email.trim()} is now a catering manager`
          : "Manager account created",
      );
      setOpen(false);
      reset();
      void queryClient.invalidateQueries({ queryKey: ["managers"] });
    },
  });

  const onSubmit = handleSubmit((values) => mutation.mutate(values));

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) reset();
      }}
    >
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus className="mr-1.5 size-3.5" /> Add manager
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add a catering manager</DialogTitle>
          <DialogDescription>
            Create a new partner account, or authorize someone who already
            uses CaterPro.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          {/* Mode switch */}
          <div
            role="radiogroup"
            aria-label="How to add a manager"
            className="grid grid-cols-2 gap-2 rounded-lg border border-border bg-cream-50 p-1"
          >
            <button
              type="button"
              role="radio"
              aria-checked={mode === "create"}
              onClick={() => setValue("mode", "create", { shouldDirty: true })}
              className={cn(
                "rounded-md px-3 py-2 text-sm font-semibold transition-colors",
                mode === "create"
                  ? "bg-card text-ink-900 shadow-soft"
                  : "text-ink-500 hover:text-ink-800",
              )}
            >
              Create new
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={mode === "authorize"}
              onClick={() => setValue("mode", "authorize", { shouldDirty: true })}
              className={cn(
                "rounded-md px-3 py-2 text-sm font-semibold transition-colors",
                mode === "authorize"
                  ? "bg-card text-ink-900 shadow-soft"
                  : "text-ink-500 hover:text-ink-800",
              )}
            >
              Authorize existing
            </button>
          </div>

          <Field label="Full name" htmlFor="am-name" error={errors.name?.message} required>
            <Input
              id="am-name"
              placeholder="e.g. Farhana Karim"
              {...register("name")}
            />
          </Field>
          <Field
            label="Email"
            htmlFor="am-email"
            error={errors.email?.message}
            hint={
              mode === "authorize"
                ? "If this email already has an account, that account is promoted to manager."
                : undefined
            }
            required
          >
            <Input id="am-email" type="email" placeholder="manager@example.com" {...register("email")} />
          </Field>

          {mode === "create" ? (
            <Field
              label="Temporary password"
              htmlFor="am-password"
              error={errors.password?.message}
              hint="At least 8 characters — they should change it later."
              required
            >
              <Input id="am-password" type="password" {...register("password")} />
            </Field>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Business name" htmlFor="am-business" error={errors.businessName?.message}>
              <Input
                id="am-business"
                placeholder="e.g. Spice Route Catering"
                {...register("businessName")}
              />
            </Field>
            <Field label="Phone" htmlFor="am-phone" error={errors.phone?.message}>
              <Input id="am-phone" placeholder="+8801…" {...register("phone")} />
            </Field>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={mutation.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? (
                <>
                  <Spinner className="mr-2 size-4" />
                  {mode === "create" ? "Creating…" : "Authorizing…"}
                </>
              ) : mode === "create" ? (
                "Create manager"
              ) : (
                "Authorize manager"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
