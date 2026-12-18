import { createFileRoute } from "@tanstack/react-router";
import { Check } from "lucide-react";
import agitatorImage from "@/assets/industrial-agitators.jpg.asset.json";
import dosingImage from "@/assets/chemical-dosing-systems.jpg.asset.json";
import tankImage from "@/assets/storage-tanks.jpg.asset.json";
import { PageHero, SectionHeading } from "@/components/site/common";
import { CtaSection } from "@/components/site/cta-section";
import { CAPABILITIES } from "@/lib/content";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/manufacturing")({
  head: () =>
    pageHead(
      "Manufacturing Capabilities | Chennai Equipments",
      "Industrial equipment manufacturing, tank fabrication, piping, erection, commissioning, FRP lining, spares and maintenance support in Chennai.",
      "/manufacturing",
    ),
  component: ManufacturingPage,
});

function ManufacturingPage() {
  return (
    <>
      <PageHero
        eyebrow="Manufacturing"
        title="From equipment requirement to manufacturing scope"
        description="Industrial equipment manufacturing and fabrication with attention to engineering requirements and practical project needs."
      />
      <section className="py-20">
        <div className="site-container">
          <SectionHeading
            eyebrow="Our capabilities"
            title="Manufacturing support across the equipment lifecycle"
            description="Discuss your process, site and equipment requirements so the applicable scope can be confirmed."
          />
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {CAPABILITIES.map(({ title, description, icon: Icon }) => (
              <article
                key={title}
                className="rounded-2xl border p-7 transition-colors hover:border-primary/40"
              >
                <Icon className="size-7 text-primary" />
                <h2 className="mt-5 text-xl font-extrabold">{title}</h2>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="bg-secondary py-20">
        <div className="site-container">
          <SectionHeading
            eyebrow="Equipment portfolio"
            title="Equipment and fabrication work"
            description="Photographs from Chennai Equipments’ existing product portfolio."
          />
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              { image: tankImage.url, name: "Storage tank equipment" },
              { image: agitatorImage.url, name: "Industrial agitator equipment" },
              { image: dosingImage.url, name: "Chemical dosing equipment" },
            ].map((item) => (
              <figure key={item.name} className="overflow-hidden rounded-2xl bg-card">
                <img
                  src={item.image}
                  alt={item.name}
                  className="aspect-square w-full object-cover"
                  loading="lazy"
                  width={600}
                  height={600}
                />
                <figcaption className="p-5 text-sm font-bold">{item.name}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
      <section className="py-20">
        <div className="site-container grid gap-10 lg:grid-cols-2">
          <SectionHeading eyebrow="Project requirements" title="What to share when you enquire" />
          <div className="grid gap-3">
            {[
              "Equipment and intended application",
              "Required capacity or process information, if available",
              "Installation location and site conditions",
              "Related piping, fabrication or commissioning scope",
            ].map((item) => (
              <div
                key={item}
                className="flex items-center gap-3 rounded-lg bg-primary-soft p-4 text-sm font-semibold"
              >
                <Check className="size-4 text-primary" />
                {item}
              </div>
            ))}
          </div>
        </div>
      </section>
      <CtaSection title="Discuss Your Manufacturing Requirement" />
    </>
  );
}
