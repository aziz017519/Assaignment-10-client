"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Briefcase, Plus, Search } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { endpoints } from "@/lib/endpoints";
import { unwrapList, type Manager } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/label";
import { EmptyState } from "@/components/ui/empty-state";
import { CardSkeletonGrid } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { UserActions } from "@/components/admin/user-actions";
import { Spinner } from "@/components/ui/spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

function CreateManagerDialog() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    businessName: "",
    phone: "",
  });
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: () =>
      api.post(
        endpoints.users.createManager,
        {
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
          phone: form.phone.trim() || undefined,
          businessInfo: form.businessName.trim()
            ? { businessName: form.businessName.trim() }
            : undefined,
        },
        { redirectOn403: false },
      ),
    onSuccess: () => {
      toast.success("Catering manager created");
      setOpen(false);
      setForm({ name: "", email: "", password: "", businessName: "", phone: "" });
      void queryClient.invalidateQueries({ queryKey: ["managers"] });
    },
  });

  const valid =
    form.name.trim().length >= 2 &&
    /\S+@\S+\.\S+/.test(form.email) &&
    form.password.length >= 8;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus className="mr-1.5 size-3.5" /> New manager
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create a catering manager</DialogTitle>
          <DialogDescription>
            The account is created with the manager role and can sign in
            immediately.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <Field label="Full name" htmlFor="cm-name" required>
            <Input
              id="cm-name"
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              placeholder="e.g. Farhana Karim"
            />
          </Field>
          <Field label="Email" htmlFor="cm-email" required>
            <Input
              id="cm-email"
              type="email"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              placeholder="manager@example.com"
            />
          </Field>
          <Field
            label="Temporary password"
            htmlFor="cm-password"
            hint="At least 8 characters — they should change it later."
            required
          >
            <Input
              id="cm-password"
              type="password"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Business name" htmlFor="cm-business">
              <Input
                id="cm-business"
                value={form.businessName}
                onChange={(event) =>
                  setForm({ ...form, businessName: event.target.value })
                }
                placeholder="e.g. Spice Route Catering"
              />
            </Field>
            <Field label="Phone" htmlFor="cm-phone">
              <Input
                id="cm-phone"
                value={form.phone}
                onChange={(event) => setForm({ ...form, phone: event.target.value })}
                placeholder="+8801…"
              />
            </Field>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)} disabled={mutation.isPending}>
            Cancel
          </Button>
          <Button onClick={() => mutation.mutate()} disabled={!valid || mutation.isPending}>
            {mutation.isPending ? (
              <>
                <Spinner className="mr-2 size-4" /> Creating…
              </>
            ) : (
              "Create manager"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function AdminManagersPage() {
  const [search, setSearch] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["managers"],
    queryFn: () =>
      api
        .get(endpoints.users.managers("?limit=100"))
        .then((res) => unwrapList<Manager>(res).items),
  });

  const managers = useMemo(() => {
    const needle = search.trim().toLowerCase();
    if (!needle) return data ?? [];
    return (data ?? []).filter(
      (manager) =>
        manager.name.toLowerCase().includes(needle) ||
        manager.email.toLowerCase().includes(needle) ||
        (manager.businessInfo?.businessName ?? "").toLowerCase().includes(needle),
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
            placeholder="Search managers…"
            aria-label="Search managers"
            className="pl-9"
          />
        </div>
        <CreateManagerDialog />
      </div>

      {isLoading ? (
        <CardSkeletonGrid count={3} />
      ) : managers.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title={search ? "No managers match" : "No managers yet"}
          description={
            search
              ? "Try a different name, email or business."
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
                <TableHead className="text-right">Packages</TableHead>
                <TableHead className="text-right">Bookings</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {managers.map((manager) => (
                <TableRow key={manager.id ?? manager._id}>
                  <TableCell>
                    <span className="block font-semibold text-ink-900">
                      {manager.name}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {manager.email}
                    </span>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {manager.businessInfo?.businessName ?? "—"}
                    <span className="block text-xs text-ink-400">
                      Joined {formatDate(manager.createdAt)}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    {manager.packageCount ?? 0}
                  </TableCell>
                  <TableCell className="text-right">
                    {manager.bookingCount ?? 0}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={manager.status} />
                  </TableCell>
                  <TableCell>
                    <UserActions
                      user={{
                        id: manager.id ?? manager._id ?? "",
                        name: manager.name,
                        role: manager.role,
                        status: manager.status,
                      }}
                      queryKey={["managers"]}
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
