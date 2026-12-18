import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { PageHero, SectionHeading } from "@/components/site/common";
import { CtaSection } from "@/components/site/cta-section";
import { INDUSTRIES } from "@/lib/content";
import { productsQueryOptions } from "@/lib/public-queries";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/industries")({
  head: () =>
    pageHead(
      "Industries We Serve | Chennai Equipments",
      "Industrial equipment for water treatment, wastewater treatment, chemical processing, manufacturing, engineering, EPC and process applications.",
      "/industries",
    ),
  component: IndustriesPage,
});

function IndustriesPage() {
  const { data: products } = useSuspenseQuery(productsQueryOptions());
  return (
    <>
      <PageHero
        eyebrow="Industries we serve"
        title="Industrial equipment for diverse applications"
        description="Equipment requirements reviewed around the treatment objective, industrial process and practical project conditions."
      />
      <section className="py-20">
        <div className="site-container">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {INDUSTRIES.map(({ title, description, icon: Icon }, index) => {
              const product = products[index % Math.max(products.length, 1)];
              return (
                <article key={title} className="overflow-hidden rounded-2xl border bg-card">
                  <div className="relative aspect-[16/9] bg-secondary">
                    {product ? (
                      <img
                        src={product.image_url}
                        alt={`${title} equipment application`}
                        className="size-full object-cover"
                        loading="lazy"
                      />
                    ) : null}
                    <div className="absolute inset-0 bg-dark/35" />
                    <Icon className="absolute bottom-5 left-5 size-9 text-dark-foreground" />
                  </div>
                  <div className="p-7">
                    <h2 className="text-xl font-extrabold">{title}</h2>
                    <p className="mt-3 text-sm leading-6 text-muted-foreground">{description}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
      <section className="bg-secondary py-20">
        <div className="site-container">
          <SectionHeading
            eyebrow="Equipment by application"
            title="Explore the product range"
            description="Open a product page to review applications and share your project-specific requirements."
          />
          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <Link
                key={product.id}
                to="/products/$slug"
                params={{ slug: product.slug }}
                className="group flex items-center justify-between rounded-xl bg-card p-4 text-sm font-bold hover:text-primary-dark"
              >
                {product.name}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </Link>
            ))}
          </div>
        </div>
      </section>
      <CtaSection title="Discuss Your Industrial Application" />
    </>
  );
}
