"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Briefcase, ChevronRight } from "lucide-react";
import { api } from "@/lib/api";
import { endpoints } from "@/lib/endpoints";
import { unwrapPaginated, type Manager } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { useDebouncedValue } from "@/lib/hooks/use-debounced-value";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { TableSkeleton } from "@/components/ui/skeleton";
import { UserActions } from "@/components/admin/user-actions";
import { ManagerAddDialog } from "@/components/admin/manager-add-dialog";
import { ManagerDetailDialog } from "@/components/admin/manager-detail-dialog";
import {
  FilterSelect,
  ListFooter,
  ListToolbar,
  QueryError,
} from "@/components/admin/list-tools";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const LIMIT = 20;

/** Admin managers list: server-side search + status filter + pagination. */
export function AdminManagers() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [detailId, setDetailId] = useState<string | null>(null);

  const debouncedSearch = useDebouncedValue(search, 400);

  const query = new URLSearchParams();
  if (debouncedSearch.trim()) query.set("search", debouncedSearch.trim());
  if (status) query.set("status", status);
  query.set("page", String(page));
  query.set("limit", String(LIMIT));

  const { data, isPending, isFetching, isError, refetch } = useQuery({
    queryKey: ["managers", debouncedSearch.trim(), status, page],
    queryFn: () =>
      api
        .get(endpoints.admin.managers(`?${query.toString()}`))
        .then((res) => unwrapPaginated<Manager>(res, page, LIMIT)),
    placeholderData: (previous) => previous,
  });

  const managers = data?.items ?? [];
  const hasFilters = Boolean(debouncedSearch.trim() || status);

  return (
    <div className="space-y-5">
      <ListToolbar
        search={search}
        onSearchChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
        searchPlaceholder="Search by name or email…"
        searchLabel="Search managers"
        actions={<ManagerAddDialog />}
      >
        <FilterSelect
          label="Filter by status"
          value={status}
          onChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
          options={[
            { value: "", label: "All statuses" },
            { value: "active", label: "Active" },
            { value: "inactive", label: "Inactive" },
          ]}
        />
      </ListToolbar>

      {isError ? (
        <QueryError
          title="We couldn't load the managers"
          description="The managers service didn't respond. Try again in a moment."
          onRetry={() => void refetch()}
        />
      ) : isPending ? (
        <TableSkeleton rows={6} cols={5} />
      ) : managers.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title={hasFilters ? "No managers match" : "No managers yet"}
          description={
            hasFilters
              ? "Try a different name, email or status."
              : "Create catering manager accounts so they can publish packages and take bookings."
          }
        />
      ) : (
        <div className="rounded-xl border border-border bg-card shadow-soft">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Manager</TableHead>
                <TableHead>Business</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {managers.map((manager) => (
                <TableRow key={manager.id}>
                  <TableCell>
                    <button
                      type="button"
                      onClick={() => setDetailId(manager.id)}
                      className="group flex items-center gap-1 text-left"
                    >
                      <span>
                        <span className="block font-semibold text-ink-900 group-hover:text-burgundy-700">
                          {manager.name}
                        </span>
                        <span className="block text-xs text-muted-foreground">
                          {manager.email}
                        </span>
                      </span>
                      <ChevronRight
                        className="size-3.5 shrink-0 text-ink-400 transition-transform group-hover:translate-x-0.5"
                        aria-hidden
                      />
                    </button>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {manager.businessInfo?.businessName ?? "—"}
                    <span className="block text-xs text-ink-400">
                      Joined {formatDate(manager.createdAt)}
                    </span>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={manager.status} />
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setDetailId(manager.id)}
                      >
                        View
                      </Button>
                      <UserActions
                        user={{
                          id: manager.id,
                          name: manager.name,
                          role: manager.role,
                          status: manager.status,
                        }}
                        queryKey={["managers"]}
                        allowRoleChange={false}
                        statusEndpoint={endpoints.admin.managerStatus(manager.id)}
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
          noun="managers"
        />
      ) : null}

      <ManagerDetailDialog managerId={detailId} onOpenChange={(open) => !open && setDetailId(null)} />
    </div>
  );
}
