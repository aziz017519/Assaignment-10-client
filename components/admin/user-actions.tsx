"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ShieldCheck, UserX, UserCheck } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { endpoints } from "@/lib/endpoints";
import type { Role, UserStatus } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { ConfirmDialog } from "@/components/ui/alert-dialog";
import { Spinner } from "@/components/ui/spinner";

type PendingAction =
  | { kind: "status"; status: UserStatus }
  | { kind: "role"; role: Role };

/**
 * Row controls for admin user tables: suspend/activate and change role,
 * both behind confirmation dialogs.
 */
export function UserActions({
  user,
  queryKey,
  allowRoleChange = true,
  roleChangeDisabledReason,
  statusEndpoint,
}: {
  user: { id: string; name: string; role: Role; status: UserStatus };
  queryKey: unknown[];
  /** Hide the role control entirely (e.g. managers don't expose it). */
  allowRoleChange?: boolean;
  /** Shown greyed-out with a tooltip — e.g. "you can't change your own role". */
  roleChangeDisabledReason?: string;
  /** Override the status endpoint (admins use /admin/managers/:id/status). */
  statusEndpoint?: string;
}) {
  const [pending, setPending] = useState<PendingAction | null>(null);
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (action: PendingAction) =>
      action.kind === "status"
        ? api.patch(
            statusEndpoint ?? endpoints.users.updateStatus(user.id),
            { status: action.status },
            { redirectOn403: false },
          )
        : api.patch(
            endpoints.users.updateRole(user.id),
            { role: action.role },
            { redirectOn403: false },
          ),
    onSuccess: (_data, action) => {
      toast.success(
        action.kind === "status"
          ? `${user.name} is now ${action.status}`
          : `${user.name} is now a ${action.role}`,
      );
      setPending(null);
      void queryClient.invalidateQueries({ queryKey });
      void queryClient.invalidateQueries({ queryKey: ["users"] });
    },
    onError: () => setPending(null),
  });

  const nextStatus: UserStatus = user.status === "active" ? "inactive" : "active";

  const describe = (action: PendingAction | null) => {
    if (!action) return { title: "", description: "" };
    if (action.kind === "status") {
      return action.status === "inactive"
        ? {
            title: `Suspend ${user.name}?`,
            description:
              "They lose access to the platform immediately. You can reactivate them any time.",
          }
        : {
            title: `Reactivate ${user.name}?`,
            description: "They will be able to sign in and use CaterPro again.",
          };
    }
    return {
      title: `Change ${user.name}'s role?`,
      description: `They will become a${action.role === "admin" ? "n" : ""} ${action.role} with all the permissions that come with it.`,
    };
  };

  const confirmLabel =
    pending?.kind === "status"
      ? pending.status === "inactive"
        ? "Suspend"
        : "Reactivate"
      : "Change role";

  const info = describe(pending);

  return (
    <>
      <div className="flex items-center justify-end gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setPending({ kind: "status", status: nextStatus })}
          disabled={mutation.isPending}
          className={nextStatus === "inactive" ? "text-destructive hover:bg-red-50" : ""}
        >
          {nextStatus === "inactive" ? (
            <>
              <UserX className="mr-1.5 size-3.5" /> Suspend
            </>
          ) : (
            <>
              <UserCheck className="mr-1.5 size-3.5" /> Activate
            </>
          )}
        </Button>

        {allowRoleChange ? (
          <div className="relative">
            <Select
              aria-label={`Change role for ${user.name}`}
              value={user.role}
              disabled={Boolean(roleChangeDisabledReason)}
              title={roleChangeDisabledReason}
              onChange={(event) =>
                setPending({ kind: "role", role: event.target.value as Role })
              }
              className="h-9 w-32 pr-8 text-xs"
            >
              <option value="customer">Customer</option>
              <option value="manager">Manager</option>
              <option value="admin">Admin</option>
            </Select>
            <ShieldCheck
              className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-ink-400"
              aria-hidden
            />
          </div>
        ) : null}
      </div>

      <ConfirmDialog
        open={Boolean(pending)}
        onOpenChange={(open) => {
          if (!open) setPending(null);
        }}
        title={info.title}
        description={info.description}
        confirmLabel={confirmLabel}
        destructive={pending?.kind === "status" && pending.status === "inactive"}
        loading={mutation.isPending}
        onConfirm={() => {
          if (pending) mutation.mutate(pending);
        }}
      />
      {mutation.isPending ? <Spinner className="hidden" /> : null}
    </>
  );
}
