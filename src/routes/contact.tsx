import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Download, Mail, MapPin, Phone } from "lucide-react";
import profile from "@/assets/chennai-equipments-company-profile.pdf.asset.json";
import { PageHero, SectionHeading } from "@/components/site/common";
import { EnquiryForm } from "@/components/site/enquiry-form";
import { productsQueryOptions } from "@/lib/public-queries";
import { COMPANY } from "@/lib/content";
import { pageHead } from "@/lib/seo";
import { trackConversion } from "@/lib/whatsapp";

export const Route = createFileRoute("/contact")({
  validateSearch: z.object({ product: z.string().optional() }),
  head: () =>
    pageHead(
      "Contact Chennai Equipments | Request an Equipment Quote",
      "Contact Chennai Equipments for industrial equipment quotations. Call +91 99529 61625 or send your product, capacity and project requirements.",
      "/contact",
    ),
  component: ContactPage,
});

function ContactPage() {
  const { product } = Route.useSearch();
  const { data: products } = useSuspenseQuery(productsQueryOptions());
  return (
    <>
      <PageHero
        eyebrow="Contact us"
        title="Let’s discuss your industrial requirements"
        description="Tell us about your equipment, application, capacity and project location. You can submit an enquiry, call or use WhatsApp."
      />
      <section className="py-20">
        <div className="site-container grid gap-12 lg:grid-cols-[.8fr_1.2fr] lg:gap-16">
          <div>
            <SectionHeading
              eyebrow="Contact information"
              title="Start a conversation with Chennai Equipments"
              description="For water, wastewater and industrial process equipment requirements."
            />
            <div className="mt-8 space-y-4">
              <ContactCard
                icon={Phone}
                title="Phone"
                value={`${COMPANY.phoneDisplay} · ${COMPANY.landlineDisplay}`}
                href={`tel:${COMPANY.phoneHref}`}
              />
              <ContactCard
                icon={Mail}
                title="Email"
                value={COMPANY.email}
                href={`mailto:${COMPANY.email}`}
              />
              <ContactCard
                icon={MapPin}
                title="Factory & office"
                value={COMPANY.address}
                href={COMPANY.mapsUrl}
              />
            </div>
            <p className="mt-6 text-xs leading-5 text-muted-foreground">
              Chennai Equipments and Systems Private Limited
              <br />
              GST: 33AAGCC6621E1Z2
            </p>
            <a
              href={profile.url}
              download="chennai-equipments-company-profile.pdf"
              onClick={() => trackConversion("profile_download")}
              className="mt-5 inline-flex items-center gap-2 text-xs font-extrabold text-primary-dark hover:underline"
            >
              <Download className="size-4" />
              DOWNLOAD COMPANY PROFILE (PDF)
            </a>
          </div>
          <EnquiryForm
            products={products.map((item) => item.name)}
            defaultProduct={product ?? ""}
          />
        </div>
      </section>
      <section className="bg-secondary pb-20">
        <div className="site-container">
          <div className="overflow-hidden rounded-2xl border bg-card">
            <iframe
              title="Chennai Equipments location in Kattur, Thirumullaivoyal"
              src="https://www.google.com/maps?q=SIDCO%20Women%20Industrial%20Park%20Kattur%20Thirumullaivoyal%20Chennai%20600062&output=embed"
              className="h-[420px] w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>
    </>
  );
}

function ContactCard({
  icon: Icon,
  title,
  value,
  href,
}: {
  icon: typeof Phone;
  title: string;
  value: string;
  href: string;
}) {
  return (
    <a
      href={href}
      target={href.startsWith("http") ? "_blank" : undefined}
      rel={href.startsWith("http") ? "noreferrer" : undefined}
      onClick={href.startsWith("tel:") ? () => trackConversion("call_click") : undefined}
      className="flex items-start gap-4 rounded-xl border p-5 transition-colors hover:border-primary"
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary-soft">
        <Icon className="size-5 text-primary-dark" />
      </span>
      <span>
        <span className="block text-xs font-bold uppercase tracking-wider text-muted-foreground">
          {title}
        </span>
        <span className="mt-1 block text-sm font-semibold leading-6">{value}</span>
      </span>
    </a>
  );
}
