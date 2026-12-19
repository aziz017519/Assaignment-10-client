"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { CalendarDays, MapPin, Users, Info } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { endpoints } from "@/lib/endpoints";
import { authClient } from "@/lib/auth-client";
import { formatCurrency } from "@/lib/utils";
import type { Package } from "@/lib/types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Field } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";

const EVENT_TYPES = [
  "Wedding",
  "Engagement",
  "Corporate Event",
  "Birthday Party",
  "Anniversary",
  "Baby Shower",
  "Conference",
  "Other",
];

/** Tomorrow in YYYY-MM-DD (the earliest bookable date). */
function tomorrow() {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return date.toISOString().slice(0, 10);
}

function bookingSchema(minGuests: number, maxGuests?: number) {
  return z.object({
    eventType: z.string().min(1, "Please choose an event type"),
    eventDate: z
      .string()
      .min(1, "Please pick a date")
      .refine((value) => value >= tomorrow(), {
        message: "The event date must be in the future",
      }),
    guests: z
      .number({ message: "Enter the number of guests" })
      .int("Guests must be a whole number")
      .min(minGuests, `This package needs at least ${minGuests} guests`)
      .refine(
        (value) => !maxGuests || value <= maxGuests,
        `This package serves at most ${maxGuests} guests`,
      ),
    location: z.string().min(3, "Please tell us the venue or area"),
    specialInstructions: z.string().max(500, "Keep it under 500 characters").optional(),
  });
}

type BookingValues = z.infer<ReturnType<typeof bookingSchema>>;

/**
 * Booking request form.
 *
 * The estimated total is calculated client-side for display ONLY — the
 * amount is never sent to the server. The backend derives the authoritative
 * total from package.pricePerPerson * guests.
 */
export function BookingDialog({ pkg }: { pkg: Package }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { data: session, isPending: sessionPending } = authClient.useSession();

  const schema = useMemo(
    () => bookingSchema(pkg.minGuests || 1, pkg.maxGuests),
    [pkg.minGuests, pkg.maxGuests],
  );

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<BookingValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      eventType: "",
      eventDate: tomorrow(),
      guests: Math.max(pkg.minGuests || 1, 1),
      location: "",
      specialInstructions: "",
    },
    mode: "onBlur",
  });

  const guests = Number(watch("guests")) || 0;
  const estimatedTotal = guests * (pkg.pricePerPerson || 0);

  const mutation = useMutation({
    mutationFn: (values: BookingValues) =>
      api.post(endpoints.bookings.create, {
        packageId: pkg.id ?? pkg._id,
        eventType: values.eventType,
        eventDate: values.eventDate,
        guests: values.guests,
        location: values.location,
        specialInstructions: values.specialInstructions?.trim() || undefined,
        // NOTE: no `amount` — the server calculates the total.
      }),
    onSuccess: () => {
      toast.success("Booking request sent! Track it from your dashboard.");
      reset();
      setOpen(false);
      router.push("/dashboard/bookings");
    },
  });

  const requireSignIn = () => {
    if (session) return;
    const next = encodeURIComponent(`/packages/${pkg.id ?? pkg._id}`);
    router.push(`/login?next=${next}`);
  };

  const onSubmit = (values: BookingValues) => {
    if (!session) {
      requireSignIn();
      return;
    }
    mutation.mutate(values);
  };

  const minDate = tomorrow();

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) requireSignIn();
      }}
    >
      <DialogTrigger asChild>
        <Button size="lg" className="w-full">
          Book this package
        </Button>
      </DialogTrigger>

      <DialogContent size="lg">
        <DialogHeader>
          <DialogTitle>Book “{pkg.name}”</DialogTitle>
          <DialogDescription>
            Send a booking request — the caterer confirms availability before
            any payment.
          </DialogDescription>
        </DialogHeader>

        {!session && !sessionPending ? (
          <div className="rounded-lg border border-saffron-200 bg-saffron-50 p-4 text-sm text-saffron-800">
            Please{" "}
            <button
              type="button"
              onClick={requireSignIn}
              className="font-semibold underline underline-offset-2"
            >
              sign in
            </button>{" "}
            to complete your booking.
          </div>
        ) : null}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Event type" htmlFor="eventType" error={errors.eventType?.message} required>
              <div className="relative">
                <select
                  id="eventType"
                  {...register("eventType")}
                  className="h-10 w-full appearance-none rounded-lg border border-input bg-card px-3.5 pr-9 text-sm text-foreground shadow-soft transition-colors focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/25"
                >
                  <option value="">Select an occasion</option>
                  {EVENT_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
                <svg
                  aria-hidden
                  viewBox="0 0 24 24"
                  className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </div>
            </Field>

            <Field label="Event date" htmlFor="eventDate" error={errors.eventDate?.message} required>
              <Input
                id="eventDate"
                type="date"
                min={minDate}
                {...register("eventDate")}
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Number of guests"
              htmlFor="guests"
              error={errors.guests?.message}
              hint={
                pkg.maxGuests
                  ? `${pkg.minGuests}–${pkg.maxGuests} guests`
                  : `Minimum ${pkg.minGuests} guests`
              }
              required
            >
              <Input
                id="guests"
                type="number"
                inputMode="numeric"
                min={pkg.minGuests || 1}
                max={pkg.maxGuests}
                {...register("guests", { valueAsNumber: true })}
              />
            </Field>

            <Field
              label="Venue / area"
              htmlFor="location"
              error={errors.location?.message}
              required
            >
              <Input
                id="location"
                placeholder="e.g. Banquet Hall, Dhanmondi"
                {...register("location")}
              />
            </Field>
          </div>

          <Field
            label="Special instructions"
            htmlFor="specialInstructions"
            error={errors.specialInstructions?.message}
            hint="Allergies, decoration notes, start time… (optional)"
          >
            <Textarea
              id="specialInstructions"
              rows={3}
              {...register("specialInstructions")}
            />
          </Field>

          {/* Display-only estimate — never submitted. */}
          <div className="rounded-lg border border-burgundy-100 bg-burgundy-50 p-4">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-semibold text-burgundy-800">
                Estimated total
              </span>
              <span className="font-display text-xl font-semibold text-burgundy-700">
                {formatCurrency(estimatedTotal)}
              </span>
            </div>
            <p className="mt-1.5 flex items-start gap-1.5 text-xs text-burgundy-800/80">
              <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              {guests > 0
                ? `${guests} guests × ${formatCurrency(pkg.pricePerPerson)} per person. Final amount is confirmed by the caterer before payment.`
                : "Enter your guest count to see an estimate."}
            </p>
          </div>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={mutation.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={mutation.isPending || sessionPending}>
              {mutation.isPending ? (
                <>
                  <Spinner className="mr-2 size-4" /> Sending request…
                </>
              ) : (
                <>
                  <CalendarDays className="mr-2 size-4" /> Request booking
                </>
              )}
            </Button>
          </div>
        </form>

        <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
          <MapPin className="size-3.5" aria-hidden />
          <Users className="size-3.5" aria-hidden />
          No payment is taken until the caterer confirms.
        </p>
      </DialogContent>
    </Dialog>
  );
}
