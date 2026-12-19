"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, ChefHat, Play, ThumbsDown, ThumbsUp, CheckCircle2 } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { endpoints } from "@/lib/endpoints";
import type { Booking } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/alert-dialog";
import { Spinner } from "@/components/ui/spinner";

interface ActionDef {
  key: string;
  label: string;
  shortLabel?: string;
  icon: React.ComponentType<{ className?: string }>;
  variant?: "default" | "outline" | "ghost" | "destructive";
  mode: "status" | "advance";
  status?: Booking["status"];
  confirm?: { title: string; description: string };
}

/** The manager-side workflow for a booking's lifecycle. */
function actionsFor(status: Booking["status"]): ActionDef[] {
  switch (status) {
    case "Pending":
      return [
        {
          key: "confirm",
          label: "Confirm booking",
          shortLabel: "Confirm",
          icon: ThumbsUp,
          mode: "status",
          status: "Confirmed",
        },
        {
          key: "reject",
          label: "Reject request",
          shortLabel: "Reject",
          icon: ThumbsDown,
          variant: "destructive",
          mode: "status",
          status: "Rejected",
          confirm: {
            title: "Reject this booking?",
            description:
              "The customer is notified immediately and the date is released.",
          },
        },
      ];
    case "Confirmed":
      return [
        {
          key: "prepare",
          label: "Start preparation",
          shortLabel: "Prepare",
          icon: ChefHat,
          mode: "advance",
        },
      ];
    case "Preparation":
      return [
        {
          key: "progress",
          label: "Start service",
          shortLabel: "Start",
          icon: Play,
          mode: "advance",
        },
      ];
    case "In Progress":
      return [
        {
          key: "complete",
          label: "Mark completed",
          shortLabel: "Complete",
          icon: CheckCircle2,
          mode: "advance",
        },
      ];
    default:
      return [];
  }
}

/**
 * Buttons that drive a booking through the manager workflow:
 * Pending → Confirmed → Preparation → In Progress → Completed
 * (plus Reject from Pending). Uses /status for direct jumps and
 * /advance for one-step transitions.
 */
export function BookingStatusActions({
  booking,
  layout = "row",
  size = "sm",
  onDone,
}: {
  booking: Booking;
  layout?: "row" | "full";
  size?: "sm" | "default";
  onDone?: () => void;
}) {
  const [confirming, setConfirming] = useState<ActionDef | null>(null);
  const queryClient = useQueryClient();
  const id = booking.id ?? booking._id ?? "";
  const actions = actionsFor(booking.status);

  const mutation = useMutation({
    mutationFn: (action: ActionDef) =>
      action.mode === "status"
        ? api.post(
            endpoints.bookings.updateStatus(id),
            { status: action.status },
            { redirectOn403: false },
          )
        : api.post(endpoints.bookings.advance(id), undefined, {
            redirectOn403: false,
          }),
    onSuccess: (_data, action) => {
      toast.success(
        action.mode === "status"
          ? action.status === "Rejected"
            ? "Booking rejected"
            : "Booking confirmed"
          : `Moved to ${action.label.replace(/^Start |^Mark /, "").toLowerCase()}`,
      );
      setConfirming(null);
      void queryClient.invalidateQueries({ queryKey: ["bookings"] });
      onDone?.();
    },
    onError: () => setConfirming(null),
  });

  if (actions.length === 0) return null;

  const run = (action: ActionDef) => {
    if (action.confirm) {
      setConfirming(action);
      return;
    }
    mutation.mutate(action);
  };

  return (
    <>
      <div
        className={
          layout === "full"
            ? "flex flex-wrap gap-2"
            : "flex flex-wrap items-center justify-end gap-2"
        }
      >
        {actions.map((action) => {
          const Icon = action.icon;
          const pending =
            mutation.isPending && mutation.variables?.key === action.key;
          return (
            <Button
              key={action.key}
              size={size}
              variant={action.variant ?? "default"}
              onClick={() => run(action)}
              disabled={mutation.isPending}
            >
              {pending ? (
                <Spinner className="mr-1.5 size-3.5" />
              ) : (
                <Icon className="mr-1.5 size-3.5" />
              )}
              {layout === "full" ? action.label : (action.shortLabel ?? action.label)}
            </Button>
          );
        })}
        {mutation.isPending && !confirming ? (
          <span className="self-center text-xs text-muted-foreground">
            <Check className="mr-1 inline size-3" aria-hidden />
            Updating…
          </span>
        ) : null}
      </div>

      <ConfirmDialog
        open={Boolean(confirming)}
        onOpenChange={(open) => {
          if (!open) setConfirming(null);
        }}
        title={confirming?.confirm?.title ?? ""}
        description={confirming?.confirm?.description ?? ""}
        confirmLabel={confirming?.label ?? "Confirm"}
        destructive
        loading={mutation.isPending}
        onConfirm={() => {
          if (confirming) mutation.mutate(confirming);
        }}
      />
    </>
  );
}
