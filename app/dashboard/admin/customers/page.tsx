"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, Users } from "lucide-react";
import { api } from "@/lib/api";
import { endpoints } from "@/lib/endpoints";
import { unwrapList, type User } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { StatusBadge, Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import { CardSkeletonGrid } from "@/components/ui/skeleton";
import { UserActions } from "@/components/admin/user-actions";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function AdminCustomersPage() {
  const [search, setSearch] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["users", "customers"],
    queryFn: () =>
      api
        .get(endpoints.users.customers("?limit=100"))
        .then((res) => unwrapList<User>(res).items),
  });

  const customers = useMemo(() => {
    const needle = search.trim().toLowerCase();
    if (!needle) return data ?? [];
    return (data ?? []).filter(
      (user) =>
        user.name.toLowerCase().includes(needle) ||
        user.email.toLowerCase().includes(needle),
    );
  }, [data, search]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-400"
            aria-hidden
          />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search customers…"
            aria-label="Search customers"
            className="pl-9"
          />
        </div>
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {isLoading
            ? "Loading customers…"
            : `${customers.length} customer${customers.length === 1 ? "" : "s"}`}
        </p>
      </div>

      {isLoading ? (
        <CardSkeletonGrid count={3} />
      ) : customers.length === 0 ? (
        <EmptyState
          icon={Users}
          title={search ? "No customers match" : "No customers yet"}
          description={
            search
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
                    <span className="block font-semibold text-ink-900">
                      {user.name}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {user.email}
                    </span>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {user.phone ?? "—"}
                  </TableCell>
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
                    <UserActions
                      user={{
                        id: user.id,
                        name: user.name,
                        role: user.role,
                        status: user.status,
                      }}
                      queryKey={["users", "customers"]}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
