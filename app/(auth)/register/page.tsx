"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Check, Loader2, X } from "lucide-react";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import { dashboardPathFor } from "@/lib/roles";
import { humanizeAuthError } from "@/lib/auth-errors";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/label";
import { GoogleButton } from "@/components/auth/google-button";
import { PhotoUpload } from "@/components/auth/photo-upload";

const strongPassword = z
  .string()
  .min(8, "Use at least 8 characters")
  .regex(/[a-z]/, "Add a lowercase letter")
  .regex(/[A-Z]/, "Add an uppercase letter")
  .regex(/[0-9]/, "Add a number")
  .regex(/[^A-Za-z0-9]/, "Add a symbol (!@#$…)");

const schema = z
  .object({
    name: z.string().min(2, "Please enter your full name").max(80),
    email: z.string().min(1, "Email is required").email("Enter a valid email"),
    phone: z
      .string()
      .min(6, "Enter a valid phone number")
      .max(20)
      .regex(/^[0-9+\-\s()]+$/, "Only numbers and + - ( ) are allowed"),
    image: z.string().url("Enter a valid image URL").or(z.literal("")).optional(),
    password: strongPassword,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

type Values = z.infer<typeof schema>;

const PASSWORD_RULES = [
  { label: "8+ characters", test: (v: string) => v.length >= 8 },
  { label: "Uppercase letter", test: (v: string) => /[A-Z]/.test(v) },
  { label: "Lowercase letter", test: (v: string) => /[a-z]/.test(v) },
  { label: "Number", test: (v: string) => /[0-9]/.test(v) },
  { label: "Symbol", test: (v: string) => /[^A-Za-z0-9]/.test(v) },
];

function RegisterForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next");
  const [submitting, setSubmitting] = useState(false);
  const { data: session, isPending } = authClient.useSession();

  // Already signed in? Go straight to the dashboard.
  useEffect(() => {
    if (isPending || !session?.user) return;
    router.replace(next || dashboardPathFor(session.user.role));
  }, [isPending, session, next, router]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", phone: "", image: "", password: "", confirmPassword: "" },
  });

  const password = watch("password") ?? "";
  const image = watch("image") ?? "";

  const onSubmit = async (values: Values) => {
    setSubmitting(true);
    try {
      const { error } = await authClient.signUp.email({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
        phone: values.phone.trim(),
        ...(values.image ? { image: values.image } : {}),
      });

      if (error) {
        toast.error(humanizeAuthError(error.message));
        setSubmitting(false);
        return;
      }

      toast.success("Account created! Welcome to CaterPro.");
      router.push(next || "/dashboard/customer");
      router.refresh();
    } catch {
      toast.error("Something went wrong while creating your account.");
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-soft sm:p-8">
      <h1 className="font-display text-2xl font-semibold text-ink-900 sm:text-3xl">
        Create your account
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Book catering packages, track payments and manage every event.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
        <Field label="Full name" htmlFor="name" error={errors.name?.message} required>
          <Input id="name" autoComplete="name" placeholder="Ayesha Rahman" {...register("name")} />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Email" htmlFor="email" error={errors.email?.message} required>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              {...register("email")}
            />
          </Field>
          <Field label="Phone" htmlFor="phone" error={errors.phone?.message} required>
            <Input
              id="phone"
              type="tel"
              autoComplete="tel"
              placeholder="+880 1700 000000"
              {...register("phone")}
            />
          </Field>
        </div>

        <PhotoUpload value={image} onChange={(url) => setValue("image", url, { shouldValidate: true })} />

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Password" htmlFor="password" error={errors.password?.message} required>
            <Input id="password" type="password" autoComplete="new-password" {...register("password")} />
          </Field>
          <Field
            label="Confirm password"
            htmlFor="confirmPassword"
            error={errors.confirmPassword?.message}
            required
          >
            <Input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              {...register("confirmPassword")}
            />
          </Field>
        </div>

        <ul className="flex flex-wrap gap-x-4 gap-y-1.5">
          {PASSWORD_RULES.map((rule) => {
            const ok = rule.test(password);
            return (
              <li
                key={rule.label}
                className={`inline-flex items-center gap-1 text-xs font-medium ${
                  ok ? "text-herb-600" : "text-ink-400"
                }`}
              >
                {ok ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}
                {rule.label}
              </li>
            );
          })}
        </ul>

        <Button type="submit" size="lg" className="w-full" disabled={submitting}>
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {submitting ? "Creating account…" : "Create account"}
        </Button>
      </form>

      <div className="my-5 flex items-center gap-3 text-xs font-semibold uppercase tracking-wider text-ink-400">
        <span className="h-px flex-1 bg-border" />
        or sign up with
        <span className="h-px flex-1 bg-border" />
      </div>

      <GoogleButton label="Sign up with Google" next={next} mode="signup" />

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href={`/login${next ? `?next=${encodeURIComponent(next)}` : ""}`}
          className="font-semibold text-burgundy-700 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="h-40" />}>
      <RegisterForm />
    </Suspense>
  );
}
