import { Link } from "@tanstack/react-router";
import { ArrowUpRight, MessageSquareText } from "lucide-react";
import type { Product } from "@/lib/types";

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="product-card group flex h-full flex-col overflow-hidden rounded-2xl border bg-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5">
      <Link
        to="/products/$slug"
        params={{ slug: product.slug }}
        className="relative block aspect-[4/3] overflow-hidden bg-secondary"
        aria-label={`View ${product.name}`}
      >
        <img
          src={product.image_url}
          alt={`${product.name} manufactured by Chennai Equipments`}
          className="size-full object-cover"
          loading="lazy"
          width={600}
          height={450}
        />
        <span className="absolute right-4 top-4 grid size-10 place-items-center rounded-full bg-background/95 text-primary shadow-sm transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
          <ArrowUpRight className="size-4" />
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-xl font-extrabold">
          <Link
            to="/products/$slug"
            params={{ slug: product.slug }}
            className="transition-colors hover:text-primary-dark"
          >
            {product.name}
          </Link>
        </h3>
        <p className="mt-3 flex-1 text-sm leading-6 text-muted-foreground">{product.summary}</p>
        <div className="mt-6 flex flex-wrap items-center gap-3 border-t pt-5">
          <Link
            to="/products/$slug"
            params={{ slug: product.slug }}
            className="text-xs font-extrabold tracking-wide text-primary-dark hover:underline"
          >
            VIEW DETAILS
          </Link>
          <span className="h-4 w-px bg-border" />
          <Link
            to="/contact"
            search={{ product: product.name }}
            className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-wide text-foreground hover:text-primary-dark"
          >
            <MessageSquareText className="size-3.5" /> ENQUIRE NOW
          </Link>
        </div>
      </div>
    </article>
  );
}
