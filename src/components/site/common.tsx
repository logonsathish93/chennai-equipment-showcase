import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  light = false,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  light?: boolean;
}) {
  return (
    <div className={cn("max-w-3xl", align === "center" && "mx-auto text-center")}>
      <span className={cn("eyebrow", light && "text-primary")}>{eyebrow}</span>
      <h2
        className={cn(
          "mt-5 text-3xl font-extrabold leading-[1.12] sm:text-4xl lg:text-[2.75rem]",
          light ? "text-dark-foreground" : "text-foreground",
        )}
      >
        {title}
      </h2>
      {description ? (
        <p
          className={cn(
            "mt-5 text-base leading-7",
            light ? "text-dark-foreground/70" : "text-muted-foreground",
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}

export function ArrowLink({
  to,
  children,
  variant = "default",
  search,
  className,
}: {
  to: "/" | "/about" | "/contact" | "/products" | "/projects";
  children: ReactNode;
  variant?: "default" | "outline" | "secondary";
  search?: { product?: string };
  className?: string;
}) {
  return (
    <Link
      to={to}
      search={search ?? {}}
      className={cn(
        buttonVariants({ variant, size: "lg" }),
        "group h-12 rounded-md px-6 text-xs font-extrabold tracking-[0.1em]",
        className,
      )}
    >
      {children}
      <ArrowRight className="transition-transform group-hover:translate-x-1" />
    </Link>
  );
}

export function Breadcrumbs({ items }: { items: Array<{ label: string; to?: string }> }) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground"
    >
      <Link to="/" className="transition-colors hover:text-primary">
        Home
      </Link>
      {items.map((item) => (
        <span key={item.label} className="flex items-center gap-2">
          <ChevronRight className="size-3" />
          {item.to ? (
            <Link to={item.to} className="transition-colors hover:text-primary">
              {item.label}
            </Link>
          ) : (
            <span aria-current="page" className="text-foreground">
              {item.label}
            </span>
          )}
        </span>
      ))}
    </nav>
  );
}

export function PageHero({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden bg-dark py-16 text-dark-foreground sm:py-20">
      <div className="industrial-grid absolute inset-0 opacity-30" />
      <div className="absolute -right-20 -top-24 size-80 rounded-full border-[70px] border-primary/10" />
      <div className="site-container relative">
        <Breadcrumbs items={[{ label: title }]} />
        <div className="mt-10 max-w-4xl">
          <span className="eyebrow text-primary">{eyebrow}</span>
          <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] sm:text-5xl lg:text-6xl">
            {title}
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-dark-foreground/70 sm:text-lg">
            {description}
          </p>
          {children ? <div className="mt-8">{children}</div> : null}
        </div>
      </div>
    </section>
  );
}

export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-primary/40 bg-primary-soft p-8 text-center">
      <h3 className="text-xl font-bold">{title}</h3>
      <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-muted-foreground">{description}</p>
    </div>
  );
}
