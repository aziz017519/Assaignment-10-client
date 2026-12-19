import Image from "next/image";
import Link from "next/link";
import { Users, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { formatCurrency, truncate, fallbackImage } from "@/lib/utils";
import type { Package } from "@/lib/types";
import { HoverLift } from "@/components/motion";

/**
 * Equal-height package card with a fixed 4:3 image (aspect-ratio +
 * object-cover) so every grid row lines up.
 */
export function PackageCard({ pkg }: { pkg: Package }) {
  const id = pkg.id ?? pkg._id ?? "";
  const image = pkg.images?.[0] || pkg.image || fallbackImage(id || pkg.name);
  const categoryName =
    typeof pkg.category === "string"
      ? pkg.category
      : pkg.category?.name || pkg.categoryName || "Package";
  const rating = Number(pkg.rating ?? 0);
  const reviews = Number(pkg.reviewCount ?? 0);

  return (
    <HoverLift className="h-full">
      <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card shadow-soft transition-shadow hover:shadow-lift">
        <Link
          href={`/packages/${id}`}
          className="relative block aspect-[4/3] overflow-hidden bg-cream-200"
          tabIndex={-1}
          aria-hidden
        >
          <Image
            src={image}
            alt={pkg.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <span className="absolute left-3 top-3">
            <Badge variant="accent" className="shadow-soft">
              {categoryName}
            </Badge>
          </span>
          {pkg.featured || pkg.isFeatured ? (
            <span className="absolute right-3 top-3 rounded-full bg-burgundy-700 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-cream-50 shadow-soft">
              Featured
            </span>
          ) : null}
        </Link>

        <div className="flex flex-1 flex-col p-5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-ink-500">
            <span className="inline-flex items-center gap-1">
              <Star className="h-3.5 w-3.5 fill-saffron-400 text-saffron-400" />
              {rating > 0 ? rating.toFixed(1) : "New"}
            </span>
            {reviews > 0 ? <span className="text-ink-400">({reviews})</span> : null}
            <span className="ml-auto inline-flex items-center gap-1 text-ink-400">
              <Users className="h-3.5 w-3.5" /> min {pkg.minGuests} guests
            </span>
          </div>

          <h3 className="mt-2 font-display text-lg font-semibold leading-snug text-ink-900">
            <Link href={`/packages/${id}`} className="hover:text-burgundy-700">
              {pkg.name}
            </Link>
          </h3>

          <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted-foreground">
            {truncate(pkg.description, 110)}
          </p>

          <div className="mt-4 flex items-end justify-between gap-3 border-t border-border pt-4">
            <p>
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-ink-400">
                Per person
              </span>
              <span className="font-display text-xl font-semibold text-burgundy-700">
                {formatCurrency(pkg.pricePerPerson)}
              </span>
            </p>
            <Link
              href={`/packages/${id}`}
              className={buttonVariants({ size: "sm" })}
            >
              View details
            </Link>
          </div>
        </div>
      </article>
    </HoverLift>
  );
}
