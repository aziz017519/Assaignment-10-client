"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Tags, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { endpoints } from "@/lib/endpoints";
import { unwrapList } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/alert-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { CardSkeletonGrid } from "@/components/ui/skeleton";
import { QueryError } from "@/components/admin/list-tools";
import {
  CategoryDialog,
  type CategoryRow,
} from "@/components/admin/category-dialog";

const QUERY_KEY = ["categories"];

/** Only real URLs may be used as an <img> src — seeds store lucide icon
 * names (e.g. "rings") in `icon`, which would resolve as relative paths. */
function isImageUrl(value?: string) {
  return Boolean(value && /^(https?:\/\/|\/|data:)/.test(value));
}

/** Admin categories: card grid with create/edit/delete behind dialogs. */
export function AdminCategories() {
  const queryClient = useQueryClient();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<CategoryRow | null>(null);
  const [removing, setRemoving] = useState<CategoryRow | null>(null);

  const { data, isPending, isError, refetch } = useQuery({
    queryKey: QUERY_KEY,
    queryFn: () =>
      api.get(endpoints.admin.categories).then((res) => unwrapList<CategoryRow>(res).items),
  });

  const removeMutation = useMutation({
    mutationFn: (row: CategoryRow) =>
      api.delete(endpoints.admin.removeCategory(row.id), { redirectOn403: false }),
    onSuccess: (_res, row) => {
      toast.success(`"${row.name}" deleted`);
      setRemoving(null);
      void queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
    // The server's 409 ("N package(s) still use this category") is surfaced
    // by api's automatic error toast — just close the dialog here.
    onError: () => setRemoving(null),
  });

  const categories = data ?? [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold text-ink-900">Food categories</h2>
          <p className="text-sm text-muted-foreground">
            Categories group packages across the whole platform.
          </p>
        </div>
        <Button
          size="sm"
          onClick={() => {
            setEditing(null);
            setDialogOpen(true);
          }}
        >
          New category
        </Button>
      </div>

      {isError ? (
        <QueryError
          title="We couldn't load the categories"
          description="The categories service didn't respond. Try again in a moment."
          onRetry={() => void refetch()}
        />
      ) : isPending ? (
        <CardSkeletonGrid count={6} />
      ) : categories.length === 0 ? (
        <EmptyState
          icon={Tags}
          title="No categories yet"
          description="Create the first category so managers can classify their packages."
          actionLabel="Create category"
          onAction={() => {
            setEditing(null);
            setDialogOpen(true);
          }}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((row) => (
            <article
              key={row.id}
              className="flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-soft"
            >
              <div className="flex items-center gap-3 border-b border-border bg-cream-50 p-4">
                {isImageUrl(row.image) || isImageUrl(row.icon) ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={(isImageUrl(row.image) ? row.image : row.icon)!}
                    alt=""
                    className="size-11 shrink-0 rounded-lg object-cover"
                  />
                ) : (
                  <span
                    aria-hidden
                    className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-burgundy-700 font-display text-lg font-bold text-cream-50"
                  >
                    {(row.name || "?").charAt(0).toUpperCase()}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-display text-base font-semibold text-ink-900">
                    {row.name}
                  </h3>
                </div>
              </div>
              <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                <p className="text-sm text-muted-foreground line-clamp-3">
                  {row.description || "No description yet."}
                </p>
                <div className="flex justify-end gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setEditing(row);
                      setDialogOpen(true);
                    }}
                  >
                    <Pencil className="mr-1.5 size-3.5" aria-hidden /> Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setRemoving(row)}
                    className="text-destructive hover:bg-red-50"
                  >
                    <Trash2 className="mr-1.5 size-3.5" aria-hidden /> Delete
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <CategoryDialog
        open={dialogOpen}
        category={editing}
        onOpenChange={setDialogOpen}
      />

      <ConfirmDialog
        open={Boolean(removing)}
        onOpenChange={(open) => {
          if (!open) setRemoving(null);
        }}
        title={`Delete "${removing?.name ?? ""}"?`}
        description={
          "If any package still uses this category, the server refuses with a “category in use” error — otherwise it's gone for good."
        }
        confirmLabel="Delete"
        destructive
        loading={removeMutation.isPending}
        onConfirm={() => {
          if (removing) removeMutation.mutate(removing);
        }}
      />
    </div>
  );
}
