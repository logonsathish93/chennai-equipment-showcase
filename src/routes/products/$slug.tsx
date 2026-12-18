import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, Check, ChevronDown, MessageCircle } from "lucide-react";
import { productQueryOptions, productsQueryOptions } from "@/lib/public-queries";
import { pageHead, SITE_URL } from "@/lib/seo";
import { CtaSection } from "@/components/site/cta-section";
import { Breadcrumbs as Crumbs, EmptyState, SectionHeading } from "@/components/site/common";
import { ProductCard } from "@/components/site/product-card";
import { EnquiryForm } from "@/components/site/enquiry-form";
import { whatsappUrl } from "@/lib/whatsapp";

export const Route = createFileRoute("/products/$slug")({
  loader: async ({ context, params }) => {
    const [product, products] = await Promise.all([
      context.queryClient.ensureQueryData(productQueryOptions(params.slug)),
      context.queryClient.ensureQueryData(productsQueryOptions()),
    ]);
    return { product, products };
  },
  head: ({ loaderData, params }) => {
    const product = loaderData?.product;
    if (!product)
      return pageHead(
        "Product not found | Chennai Equipments",
        "The requested product page is unavailable.",
        `/products/${params.slug}`,
        true,
      );
    const base = pageHead(
      product.meta_title,
      product.meta_description,
      `/products/${product.slug}`,
    );
    return {
      ...base,
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Product",
            name: product.name,
            description: product.summary,
            url: `${SITE_URL}/products/${product.slug}`,
            brand: { "@type": "Organization", name: "Chennai Equipments" },
            manufacturer: {
              "@type": "Organization",
              name: "Chennai Equipments and Systems Private Limited",
            },
          }),
        },
        ...(product.faqs.length
          ? [
              {
                type: "application/ld+json",
                children: JSON.stringify({
                  "@context": "https://schema.org",
                  "@type": "FAQPage",
                  mainEntity: product.faqs.map(([question, answer]) => ({
                    "@type": "Question",
                    name: question,
                    acceptedAnswer: { "@type": "Answer", text: answer },
                  })),
                }),
              },
            ]
          : []),
      ],
    };
  },
  component: ProductPage,
});

function ProductPage() {
  const { slug } = Route.useParams();
  const { data: product } = useSuspenseQuery(productQueryOptions(slug));
  const { data: allProducts } = useSuspenseQuery(productsQueryOptions());
  const related = product.related_slugs
    .map((relatedSlug) => allProducts.find((item) => item.slug === relatedSlug))
    .filter((item) => item !== undefined)
    .slice(0, 3);
  return (
    <>
      <section className="bg-dark py-12 text-dark-foreground sm:py-16">
        <div className="site-container">
          <Crumbs items={[{ label: "Products", to: "/products" }, { label: product.name }]} />
          <div className="mt-10 grid items-center gap-10 lg:grid-cols-[1.1fr_.9fr] lg:gap-16">
            <div>
              <span className="eyebrow text-primary">Industrial equipment</span>
              <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] sm:text-5xl lg:text-6xl">
                {product.name}
              </h1>
              <p className="mt-6 max-w-xl text-base leading-7 text-dark-foreground/70 sm:text-lg">
                {product.summary}
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a
                  href="#product-enquiry"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-primary px-6 text-xs font-extrabold text-primary-foreground hover:bg-primary-dark"
                >
                  REQUEST A QUOTATION <ArrowRight className="size-4" />
                </a>
                <a
                  href={whatsappUrl(product.name)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-dark-foreground/25 px-6 text-xs font-extrabold text-dark-foreground hover:bg-dark-foreground/10"
                >
                  <MessageCircle className="size-4" />
                  WHATSAPP
                </a>
              </div>
            </div>
            <div className="overflow-hidden rounded-3xl bg-background">
              <img
                src={product.image_url}
                alt={`${product.name} by Chennai Equipments`}
                className="aspect-[4/3] w-full object-cover"
                width={800}
                height={600}
                fetchPriority="high"
              />
            </div>
          </div>
        </div>
      </section>
      <section className="py-20">
        <div className="site-container grid gap-12 lg:grid-cols-[1fr_360px] lg:gap-16">
          <div>
            <SectionHeading
              eyebrow="Product introduction"
              title={`${product.name} for industrial applications`}
            />
            <p className="mt-6 text-base leading-8 text-muted-foreground">{product.description}</p>
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {product.features.map((feature) => (
                <div
                  key={feature}
                  className="flex items-start gap-3 rounded-lg bg-primary-soft p-4 text-sm font-semibold"
                >
                  <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                  {feature}
                </div>
              ))}
            </div>
          </div>
          <aside className="h-fit rounded-2xl border p-6">
            <h2 className="text-lg font-extrabold">Discuss your requirement</h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Share your application, capacity and project location. Specifications are confirmed
              for your requirement.
            </p>
            <a
              href="#product-enquiry"
              className="mt-6 inline-flex items-center gap-2 text-xs font-extrabold text-primary-dark"
            >
              START AN ENQUIRY <ArrowRight className="size-4" />
            </a>
          </aside>
        </div>
      </section>
      <section className="bg-secondary py-20">
        <div className="site-container grid gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading
              eyebrow="Features & specifications"
              title="Technical details confirmed for your application"
            />
            {product.specifications.length ? (
              <dl className="mt-8 overflow-hidden rounded-xl border bg-card">
                {product.specifications.map((specification) => (
                  <div
                    key={specification.id}
                    className="grid gap-2 border-b p-4 last:border-0 sm:grid-cols-2"
                  >
                    <dt className="text-sm font-bold">{specification.label}</dt>
                    <dd className="text-sm text-muted-foreground">{specification.value}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <div className="mt-8">
                <EmptyState
                  title="No generic specifications assumed"
                  description="Capacities, materials and performance details are confirmed against your project requirements before quotation."
                />
              </div>
            )}
          </div>
          <div>
            <SectionHeading eyebrow="Available configurations" title="Shaped around the project" />
            <ul className="mt-8 space-y-3">
              {product.configurations.map((configuration) => (
                <li
                  key={configuration}
                  className="flex items-start gap-3 rounded-xl bg-card p-4 text-sm leading-6"
                >
                  <Check className="mt-1 size-4 shrink-0 text-primary" />
                  {configuration}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      <section className="py-20">
        <div className="site-container grid gap-12 md:grid-cols-2">
          <div>
            <SectionHeading eyebrow="Applications" title="Where this equipment can be considered" />
            <ul className="mt-8 space-y-4">
              {product.applications.map((application) => (
                <li
                  key={application}
                  className="flex items-center gap-3 border-b pb-4 text-sm font-semibold"
                >
                  <ArrowRight className="size-4 text-primary" />
                  {application}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <SectionHeading eyebrow="Industries served" title="Relevant industry applications" />
            <div className="mt-8 flex flex-wrap gap-3">
              {product.industries.map((industry) => (
                <Link
                  to="/industries"
                  key={industry}
                  className="rounded-full border px-4 py-2 text-sm font-semibold hover:border-primary hover:bg-primary-soft"
                >
                  {industry}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
      <section className="bg-secondary py-20">
        <div className="site-container max-w-4xl">
          <SectionHeading
            eyebrow="Frequently asked questions"
            title={`${product.name}: enquiry questions`}
            align="center"
          />
          <div className="mt-10 space-y-3">
            {product.faqs.map(([question, answer]) => (
              <details key={question} className="group rounded-xl border bg-card p-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold">
                  {question}
                  <ChevronDown className="size-4 shrink-0 transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-4 text-sm leading-6 text-muted-foreground">{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      {related.length ? (
        <section className="py-20">
          <div className="site-container">
            <SectionHeading eyebrow="Related products" title="Related equipment to consider" />
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
      <CtaSection product={product.name} title={`Need ${product.name} for your project?`} />
      <section id="product-enquiry" className="scroll-mt-6 py-20">
        <div className="site-container grid gap-10 lg:grid-cols-[.8fr_1.2fr]">
          <SectionHeading
            eyebrow="Request a quotation"
            title={`Tell us about your ${product.name.toLowerCase()} requirement`}
            description="Include your application, required capacity and project location. Technical details can be confirmed during discussion."
          />
          <EnquiryForm
            products={allProducts.map((item) => item.name)}
            defaultProduct={product.name}
            heading={`${product.name} enquiry`}
          />
        </div>
      </section>
    </>
  );
}
