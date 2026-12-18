import { createFileRoute } from "@tanstack/react-router";
import { PageHero, SectionHeading } from "@/components/site/common";
import { CtaSection } from "@/components/site/cta-section";
import { SERVICES } from "@/lib/content";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/services")({
  head: () =>
    pageHead(
      "Industrial Equipment Services | Chennai Equipments",
      "Equipment requirement discussions, manufacturing, erection and commissioning support, FRP lining, spares and maintenance from Chennai Equipments.",
      "/services",
    ),
  component: ServicesPage,
});

function ServicesPage() {
  return (
    <>
      <PageHero
        eyebrow="Services"
        title="Support around your industrial equipment"
        description="From the first requirement discussion to manufacturing and applicable project-related support."
      />
      <section className="py-20">
        <div className="site-container">
          <SectionHeading
            eyebrow="What we can discuss"
            title="Equipment services aligned with your project scope"
          />
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map(({ title, description, icon: Icon }, index) => (
              <article key={title} className="rounded-2xl border bg-card p-7">
                <div className="flex items-center justify-between">
                  <Icon className="size-7 text-primary" />
                  <span className="text-xs font-bold text-muted-foreground">0{index + 1}</span>
                </div>
                <h2 className="mt-6 text-xl font-extrabold">{title}</h2>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="bg-dark py-20 text-dark-foreground">
        <div className="site-container">
          <SectionHeading
            eyebrow="A clear enquiry process"
            title="Start with the requirement. Confirm the details."
            light
          />
          <div className="mt-12 grid gap-6 md:grid-cols-4">
            {[
              "Share your application",
              "Discuss equipment scope",
              "Confirm technical requirements",
              "Coordinate the agreed project scope",
            ].map((step, index) => (
              <div key={step} className="border-l border-primary/40 pl-5">
                <span className="text-sm font-extrabold text-primary">0{index + 1}</span>
                <h3 className="mt-3 text-lg font-bold">{step}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>
      <CtaSection title="Tell Us What Your Project Needs" />
    </>
  );
}
