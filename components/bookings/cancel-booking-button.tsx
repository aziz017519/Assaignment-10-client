"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { endpoints } from "@/lib/endpoints";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/alert-dialog";

/** Cancel a booking behind a destructive confirmation dialog. */
export function CancelBookingButton({
  bookingId,
  onDone,
  size = "sm",
  variant = "outline",
}: {
  bookingId: string;
  onDone?: () => void;
  size?: "sm" | "default" | "lg";
  variant?: "outline" | "ghost" | "destructive";
}) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();

  const mutation = useMutation({
    // Cancelling = status transition to "Cancelled"; the server allows it
    // only for the booking's own customer (TRANSITIONS + role check).
    mutationFn: () =>
      api.patch(
        endpoints.bookings.updateStatus(bookingId),
        { status: "Cancelled" },
        { redirectOn403: false },
      ),
    onSuccess: () => {
      toast.success("Booking cancelled");
      setOpen(false);
      void queryClient.invalidateQueries({ queryKey: ["bookings"] });
      onDone?.();
    },
    onError: () => setOpen(false),
  });

  return (
    <>
      <Button
        variant={variant}
        size={size}
        onClick={() => setOpen(true)}
        className="text-destructive hover:bg-red-50"
      >
        Cancel
      </Button>

      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Cancel this booking?"
        description="The caterer will be notified immediately. If you already paid, the amount is refunded according to the cancellation policy."
        confirmLabel="Yes, cancel booking"
        destructive
        loading={mutation.isPending}
        onConfirm={() => mutation.mutate()}
      />
    </>
  );
}
