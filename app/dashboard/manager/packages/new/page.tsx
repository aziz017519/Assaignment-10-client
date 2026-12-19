"use client";

import { PackageForm } from "@/components/manager/package-form";

export default function NewPackagePage() {
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink-900">
          Create a package
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Set the menu, pricing and photos. You can edit everything later.
        </p>
      </div>
      <PackageForm mode="create" />
    </div>
  );
}
