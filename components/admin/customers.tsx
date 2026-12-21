"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight, Users } from "lucide-react";
import { api } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { endpoints } from "@/lib/endpoints";
import { unwrapPaginated, type User } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { useDebouncedValue } from "@/lib/hooks/use-debounced-value";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { TableSkeleton } from "@/components/ui/skeleton";
import { UserActions } from "@/components/admin/user-actions";
import { CustomerDetailDialog } from "@/components/admin/customer-detail-dialog";
import { ListFooter, ListToolbar, QueryError } from "@/components/admin/list-tools";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const LIMIT = 20;

/** Admin customers list: server-side search + pagination + role controls. */
export function AdminCustomers() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [detailId, setDetailId] = useState<string | null>(null);

  const { data: session } = authClient.useSession();
  const ownId = session?.user?.id;

  const debouncedSearch = useDebouncedValue(search, 400);

  const query = new URLSearchParams();
  if (debouncedSearch.trim()) query.set("search", debouncedSearch.trim());
  query.set("page", String(page));
  query.set("limit", String(LIMIT));

  const { data, isPending, isFetching, isError, refetch } = useQuery({
    queryKey: ["users", "customers", debouncedSearch.trim(), page],
    queryFn: () =>
      api
        .get(endpoints.admin.customers(`?${query.toString()}`))
        .then((res) => unwrapPaginated<User>(res, page, LIMIT)),
    placeholderData: (previous) => previous,
  });

  const customers = data?.items ?? [];
  const hasSearch = Boolean(debouncedSearch.trim());

  return (
    <div className="space-y-5">
      <ListToolbar
        search={search}
        onSearchChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
        searchPlaceholder="Search by name or email…"
        searchLabel="Search customers"
      >
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {isPending
            ? "Loading customers…"
            : `${(data?.total ?? 0).toLocaleString()} customer${(data?.total ?? 0) === 1 ? "" : "s"}`}
        </p>
      </ListToolbar>

      {isError ? (
        <QueryError
          title="We couldn't load the customers"
          description="The customers service didn't respond. Try again in a moment."
          onRetry={() => void refetch()}
        />
      ) : isPending ? (
        <TableSkeleton rows={6} cols={5} />
      ) : customers.length === 0 ? (
        <EmptyState
          icon={Users}
          title={hasSearch ? "No customers match" : "No customers yet"}
          description={
            hasSearch
              ? "Try another name or email address."
              : "People who register on CaterPro will appear here."
          }
        />
      ) : (
        <div className="rounded-xl border border-border bg-card shadow-soft">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {customers.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <button
                      type="button"
                      onClick={() => setDetailId(user.id)}
                      className="group flex items-center gap-1 text-left"
                    >
                      <span>
                        <span className="block font-semibold text-ink-900 group-hover:text-burgundy-700">
                          {user.name}
                        </span>
                        <span className="block text-xs text-muted-foreground">{user.email}</span>
                      </span>
                      <ChevronRight
                        className="size-3.5 shrink-0 text-ink-400 transition-transform group-hover:translate-x-0.5"
                        aria-hidden
                      />
                    </button>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{user.phone ?? "—"}</TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground">
                    {formatDate(user.createdAt)}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="capitalize">
                      {user.role}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={user.status} />
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-2">
                      <Button variant="ghost" size="sm" onClick={() => setDetailId(user.id)}>
                        View
                      </Button>
                      <UserActions
                        user={{
                          id: user.id,
                          name: user.name,
                          role: user.role,
                          status: user.status,
                        }}
                        queryKey={["users", "customers"]}
                        roleChangeDisabledReason={
                          ownId && user.id === ownId
                            ? "You can't change your own role"
                            : undefined
                        }
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {data ? (
        <ListFooter
          page={data.page}
          totalPages={data.totalPages}
          total={data.total}
          limit={LIMIT}
          disabled={isFetching}
          onPageChange={setPage}
          noun="customers"
        />
      ) : null}

      <CustomerDetailDialog
        customerId={detailId}
        onOpenChange={(open) => !open && setDetailId(null)}
      />
    </div>
  );
}
