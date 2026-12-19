"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { api } from "@/lib/api";
import { endpoints } from "@/lib/endpoints";
import { unwrapList, type Category } from "@/lib/types";
import { FALLBACK_IMAGES, fallbackImage } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { Reveal } from "@/components/motion";

const CATEGORY_FALLBACKS: Category[] = [
  { id: "cat-wedding", name: "Wedding", image: FALLBACK_IMAGES[0] },
  { id: "cat-corporate", name: "Corporate", image: FALLBACK_IMAGES[1] },
  { id: "cat-birthday", name: "Birthday", image: FALLBACK_IMAGES[2] },
  { id: "cat-buffet", name: "Buffet", image: FALLBACK_IMAGES[3] },
];

export function PopularCategories() {
  const { data, isLoading } = useQuery({
    queryKey: ["categories"],
    queryFn: () =>
      api
        .get(endpoints.categories.list())
        .then((res) => unwrapList<Category>(res).items),
  });

  const apiCategories = (data ?? []).filter((c) => c && c.name);
  const shown = (apiCategories.length > 0 ? apiCategories : CATEGORY_FALLBACKS)
    .slice(0, 4);

  return (
    <section className="section bg-cream-100">
      <div className="container-page">
        <Reveal className="mb-12 text-center">
          <span className="eyebrow">Categories</span>
          <h2 className="display-heading mt-4">Find your kind of feast</h2>
        </Reveal>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {isLoading
            ? Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="aspect-[4/3] w-full" />
                  <Skeleton className="h-5 w-1/2" />
                </div>
              ))
            : shown.map((category) => (
                <Link
                  key={category.id}
                  href={`/packages?category=${encodeURIComponent(
                    category.name.toLowerCase(),
                  )}`}
                  className="group block overflow-hidden rounded-xl border border-border bg-card shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-cream-200">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={
                        category.image ||
                        fallbackImage(category.name || "food")
                      }
                      alt={category.name}
                      className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink-950/75 via-ink-950/15 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 flex items-center justify-between p-4">
                      <span className="font-display text-lg font-semibold text-cream-50">
                        {category.name}
                      </span>
                      <ArrowRight className="size-4 text-saffron-400 transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>
                </Link>
              ))}
        </div>
      </div>
    </section>
  );
}
