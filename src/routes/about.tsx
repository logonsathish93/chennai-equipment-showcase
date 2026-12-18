import { createFileRoute } from "@tanstack/react-router";
import { Check, Factory, Focus, Handshake } from "lucide-react";
import storageImage from "@/assets/storage-tanks.jpg.asset.json";
import { PageHero, SectionHeading, ArrowLink } from "@/components/site/common";
import { CtaSection } from "@/components/site/cta-section";
import { COMPANY } from "@/lib/content";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/about")({
  head: () =>
    pageHead(
      "About Chennai Equipments | Industrial Equipment Manufacturer",
      "Learn about Chennai Equipments and Systems Private Limited, established in 2016 and manufacturing industrial equipment in Chennai, Tamil Nadu.",
      "/about",
    ),
  component: AboutPage,
});

function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About our company"
        title="Industrial equipment with a practical project focus"
        description="Chennai Equipments and Systems Private Limited manufactures equipment for water treatment, wastewater treatment and industrial process applications."
      />
      <section className="py-20 sm:py-24">
        <div className="site-container grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <SectionHeading
              eyebrow="Who we are"
              title="Your Trusted Industrial Equipment Manufacturing Partner"
            />
            <div className="mt-6 space-y-4 text-base leading-7 text-muted-foreground">
              <p>
                Established in 2016, Chennai Equipments and Systems Private Limited is based in
                Chennai, Tamil Nadu.
              </p>
              <p>
                We manufacture storage tanks, industrial filters, agitators, RO systems, chemical
                dosing systems, evaporation systems, clarifiers and UF systems for industrial
                requirements.
              </p>
              <p>
                Our work centres on manufacturing quality, engineering requirements and practical
                project needs.
              </p>
            </div>
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {[
                "Established in 2016",
                "Chennai-based manufacturing",
                "Water & wastewater equipment",
                "Industrial process applications",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-3 rounded-lg bg-primary-soft p-4 text-sm font-bold"
                >
                  <Check className="size-4 text-primary" />
                  {item}
                </div>
              ))}
            </div>
          </div>
          <div className="relative">
            <div className="industrial-grid absolute -inset-5 rounded-3xl" />
            <img
              src={storageImage.url}
              alt="Storage tank from Chennai Equipments’ existing product portfolio"
              className="relative aspect-square w-full rounded-3xl object-cover"
              width={1024}
              height={1024}
            />
          </div>
        </div>
      </section>
      <section className="bg-secondary py-20">
        <div className="site-container">
          <SectionHeading
            eyebrow="How we work"
            title="Clear requirements. Practical equipment discussions."
            align="center"
          />
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              {
                icon: Focus,
                title: "Application first",
                text: "We start with the process, treatment objective and site conditions rather than assuming a standard specification.",
              },
              {
                icon: Factory,
                title: "Manufacturing focus",
                text: "Equipment scope is shaped around confirmed engineering and practical project requirements.",
              },
              {
                icon: Handshake,
                title: "Project support",
                text: "Erection, commissioning, spares and maintenance support can be discussed within the project scope.",
              },
            ].map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-2xl bg-card p-8 text-center">
                <Icon className="mx-auto size-8 text-primary" />
                <h3 className="mt-5 text-xl font-extrabold">{title}</h3>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="py-20">
        <div className="site-container flex flex-col items-start justify-between gap-8 rounded-2xl border p-8 sm:p-10 lg:flex-row lg:items-center">
          <div>
            <span className="eyebrow">Visit or contact us</span>
            <h2 className="mt-4 text-2xl font-extrabold">Chennai, Tamil Nadu</h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
              {COMPANY.address}
              <br />
              {COMPANY.phoneDisplay} · {COMPANY.email}
            </p>
          </div>
          <ArrowLink to="/contact">CONTACT OUR TEAM</ArrowLink>
        </div>
      </section>
      <CtaSection />
    </>
  );
}
