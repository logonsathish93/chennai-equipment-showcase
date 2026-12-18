import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { productsQueryOptions } from "@/lib/public-queries";
import { PageHero, SectionHeading } from "@/components/site/common";
import { ProductCard } from "@/components/site/product-card";
import { CtaSection } from "@/components/site/cta-section";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/products/")({
  head: () =>
    pageHead(
      "Industrial Equipment Products | Chennai Equipments",
      "Explore storage tanks, industrial filters, agitators, RO, chemical dosing, evaporation systems, clarifiers and UF systems from Chennai Equipments.",
      "/products",
    ),
  component: ProductsPage,
});

function ProductsPage() {
  const { data: products } = useSuspenseQuery(productsQueryOptions());
  return (
    <>
      <PageHero
        eyebrow="Our products"
        title="Industrial equipment solutions"
        description="Explore our range of equipment designed for industrial water treatment, wastewater treatment and process applications."
      />
      <section className="py-20 sm:py-24">
        <div className="site-container">
          <SectionHeading
            eyebrow="Eight equipment categories"
            title="Equipment for treatment and process requirements"
            description="Open any product for applications, available configurations, related equipment and a product-specific quotation form."
          />
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>
      <CtaSection />
    </>
  );
}
