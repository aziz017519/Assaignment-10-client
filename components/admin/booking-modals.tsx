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
import { Textarea } from "@/components/ui/input";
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

/** Minimal booking reference the dialogs need for copy + the API call. */
export interface BookingTarget {
  id: string;
  /** Customer or package name used in the dialog copy. */
  label: string;
}

const reasonSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(3, "Give a reason of at least 3 characters")
    .max(500, "Keep the reason under 500 characters"),
});

const noteSchema = z.object({
  note: z.string().trim().max(500, "Keep the note under 500 characters"),
});

type ReasonValues = z.infer<typeof reasonSchema>;
type NoteValues = z.infer<typeof noteSchema>;

/**
 * Admin flags a booking for fraud review. The reason is mandatory — it is
 * stored on the booking and shown in the detail view.
 */
export function FlagBookingDialog({
  target,
  onOpenChange,
}: {
  target: BookingTarget | null;
  onOpenChange: (open: boolean) => void;
}) {
  const queryClient = useQueryClient();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ReasonValues>({
    resolver: zodResolver(reasonSchema),
    defaultValues: { reason: "" },
    mode: "onBlur",
  });

  useEffect(() => {
    if (target) reset({ reason: "" });
  }, [target, reset]);

  const mutation = useMutation({
    mutationFn: (values: ReasonValues) =>
      api.patch(
        endpoints.admin.flagBooking(target!.id),
        { flagged: true, reason: values.reason },
        { redirectOn403: false },
      ),
    onSuccess: () => {
      toast.success("Booking flagged for review");
      onOpenChange(false);
      void queryClient.invalidateQueries({ queryKey: ["bookings"] });
    },
  });

  const onSubmit = handleSubmit((values) => mutation.mutate(values));

  return (
    <Dialog open={Boolean(target)} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Flag booking for review?</DialogTitle>
          <DialogDescription>
            {target
              ? `Mark ${target.label}'s booking as suspicious. The reason is recorded on the booking and visible to your team.`
              : "Mark this booking as suspicious."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <Field
            label="Reason"
            htmlFor="flag-reason"
            error={errors.reason?.message}
            hint="At least 3 characters — e.g. mismatched contact details."
            required
          >
            <Textarea id="flag-reason" rows={3} {...register("reason")} />
          </Field>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={mutation.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" variant="destructive" disabled={mutation.isPending}>
              {mutation.isPending ? (
                <>
                  <Spinner className="mr-2 size-4" /> Flagging…
                </>
              ) : (
                "Flag booking"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/** Admin resolves a previous flag — the note is optional history. */
export function ResolveFlagDialog({
  target,
  onOpenChange,
}: {
  target: BookingTarget | null;
  onOpenChange: (open: boolean) => void;
}) {
  const queryClient = useQueryClient();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<NoteValues>({
    resolver: zodResolver(noteSchema),
    defaultValues: { note: "" },
    mode: "onBlur",
  });

  useEffect(() => {
    if (target) reset({ note: "" });
  }, [target, reset]);

  const mutation = useMutation({
    mutationFn: (values: NoteValues) =>
      api.patch(
        endpoints.admin.resolveBooking(target!.id),
        { note: values.note },
        { redirectOn403: false },
      ),
    onSuccess: () => {
      toast.success("Flag resolved");
      onOpenChange(false);
      void queryClient.invalidateQueries({ queryKey: ["bookings"] });
    },
  });

  const onSubmit = handleSubmit((values) => mutation.mutate(values));

  return (
    <Dialog open={Boolean(target)} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Resolve this flag?</DialogTitle>
          <DialogDescription>
            {target
              ? `Clear the review flag on ${target.label}'s booking. The flag history stays on the record.`
              : "Clear the review flag on this booking."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <Field
            label="Resolution note"
            htmlFor="resolve-note"
            error={errors.note?.message}
            hint="Optional — what did you find? At most 500 characters."
          >
            <Textarea id="resolve-note" rows={3} {...register("note")} />
          </Field>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={mutation.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? (
                <>
                  <Spinner className="mr-2 size-4" /> Resolving…
                </>
              ) : (
                "Resolve flag"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/**
 * Admin cancels a fraudulent booking. Only Pending/Confirmed bookings are
 * accepted (the server 409s otherwise) and payment status is never touched.
 */
export function CancelBookingDialog({
  target,
  onOpenChange,
}: {
  target: BookingTarget | null;
  onOpenChange: (open: boolean) => void;
}) {
  const queryClient = useQueryClient();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ReasonValues>({
    resolver: zodResolver(reasonSchema),
    defaultValues: { reason: "" },
    mode: "onBlur",
  });

  useEffect(() => {
    if (target) reset({ reason: "" });
  }, [target, reset]);

  const mutation = useMutation({
    mutationFn: (values: ReasonValues) =>
      api.patch(
        endpoints.admin.cancelBooking(target!.id),
        { reason: values.reason },
        { redirectOn403: false },
      ),
    onSuccess: () => {
      toast.success("Booking cancelled as fraudulent");
      onOpenChange(false);
      void queryClient.invalidateQueries({ queryKey: ["bookings"] });
    },
  });

  const onSubmit = handleSubmit((values) => mutation.mutate(values));

  return (
    <Dialog open={Boolean(target)} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Cancel as fraudulent?</DialogTitle>
          <DialogDescription>
            {target
              ? `This cancels ${target.label}'s booking immediately and notifies them with your reason. It cannot be undone.`
              : "This cancels the booking immediately. It cannot be undone."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <Field
            label="Reason"
            htmlFor="cancel-reason"
            error={errors.reason?.message}
            hint="At least 3 characters — the customer is notified with this text."
            required
          >
            <Textarea id="cancel-reason" rows={3} {...register("reason")} />
          </Field>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={mutation.isPending}
            >
              Keep booking
            </Button>
            <Button type="submit" variant="destructive" disabled={mutation.isPending}>
              {mutation.isPending ? (
                <>
                  <Spinner className="mr-2 size-4" /> Cancelling…
                </>
              ) : (
                "Cancel booking"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
