import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  Award,
  Building2,
  Check,
  Factory,
  MapPin,
  MessageCircle,
  PackageCheck,
  Phone,
  ShieldCheck,
} from "lucide-react";
import hero from "@/assets/homepage-treatment-systems-optimized.webp.asset.json";
import storageImage from "@/assets/storage-tanks.jpg.asset.json";
import { productsQueryOptions, projectsQueryOptions } from "@/lib/public-queries";
import { ProductCard } from "@/components/site/product-card";
import { SectionHeading, ArrowLink, EmptyState } from "@/components/site/common";
import { CtaSection } from "@/components/site/cta-section";
import { EnquiryForm } from "@/components/site/enquiry-form";
import { CAPABILITIES, COMPANY, INDUSTRIES } from "@/lib/content";
import { pageHead, SITE_URL } from "@/lib/seo";
import { trackConversion, whatsappUrl } from "@/lib/whatsapp";

export const Route = createFileRoute("/")({
  loader: async ({ context }) => {
    const [products, projects] = await Promise.all([
      context.queryClient.ensureQueryData(productsQueryOptions()),
      context.queryClient.ensureQueryData(projectsQueryOptions()),
    ]);
    return { products, projects };
  },
  head: () => ({
    ...pageHead(
      "Water Treatment Equipment Manufacturer Chennai | Chennai Equipments",
      "Chennai Equipments manufactures industrial water, wastewater and process equipment including tanks, filters, agitators, RO, dosing, evaporation, clarifiers and UF systems.",
      "/",
    ),
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          name: COMPANY.legalName,
          url: SITE_URL,
          telephone: COMPANY.phoneDisplay,
          email: COMPANY.email,
          foundingDate: "2016",
          address: {
            "@type": "PostalAddress",
            streetAddress: "#39, SIDCO Women Industrial Park, Kattur, Thirumullaivoyal",
            addressLocality: "Chennai",
            addressRegion: "Tamil Nadu",
            postalCode: "600062",
            addressCountry: "IN",
          },
        }),
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const { data: products } = useSuspenseQuery(productsQueryOptions());
  const { data: projects } = useSuspenseQuery(projectsQueryOptions());
  return (
    <>
      <section className="relative min-h-[690px] overflow-hidden bg-dark text-dark-foreground">
        <img
          src={hero.url}
          alt="Industrial tanks, filtration and reverse osmosis equipment"
          className="hero-image-enter absolute inset-0 size-full object-cover"
          width={1792}
          height={1008}
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-linear-to-r from-dark/95 via-dark/70 to-dark/15" />
        <div className="site-container relative flex min-h-[690px] items-center py-20">
          <div className="hero-enter max-w-3xl">
            <span className="eyebrow text-primary">
              <span className="h-px w-8 bg-primary" />
              YOUR EQUIPMENTS AND SYSTEMS PARTNER
            </span>
            <h1 className="mt-7 text-4xl font-extrabold leading-[1.08] sm:text-5xl lg:text-[3.8rem]">
              Industrial Water & Wastewater Treatment Equipment Manufacturer in Chennai
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-7 text-dark-foreground/75 sm:text-lg">
              Chennai Equipments manufactures industrial equipment for water treatment, wastewater
              treatment and industrial process applications.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ArrowLink to="/contact" search={{}}>
                GET A QUOTE
              </ArrowLink>
              <ArrowLink
                to="/products"
                variant="outline"
                className="border-dark-foreground/30 bg-transparent text-dark-foreground hover:bg-dark-foreground/10 hover:text-dark-foreground"
              >
                EXPLORE PRODUCTS
              </ArrowLink>
            </div>
            <div className="mt-12 grid max-w-2xl gap-4 border-t border-dark-foreground/15 pt-6 sm:grid-cols-3">
              {[
                { icon: Award, text: "Established in 2016" },
                { icon: MapPin, text: "Chennai-Based Manufacturing" },
                { icon: PackageCheck, text: "Industrial Equipment Solutions" },
              ].map(({ icon: Icon, text }) => (
                <div
                  key={text}
                  className="flex items-center gap-3 text-xs font-bold text-dark-foreground/75"
                >
                  <Icon className="size-5 shrink-0 text-primary" />
                  {text}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24">
        <div className="site-container grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <SectionHeading
              eyebrow="About Chennai Equipments"
              title="Your Trusted Industrial Equipment Manufacturing Partner"
            />
            <div className="mt-6 space-y-4 text-sm leading-7 text-muted-foreground sm:text-base">
              <p>
                <strong className="text-foreground">
                  Chennai Equipments and Systems Private Limited
                </strong>{" "}
                is an industrial equipment manufacturing company based in Chennai, Tamil Nadu,
                established in 2016.
              </p>
              <p>
                We manufacture equipment for water treatment, wastewater treatment and industrial
                process applications. Our portfolio includes storage tanks, industrial filters,
                agitators, RO systems, chemical dosing systems and evaporation systems.
              </p>
              <p>
                We focus on manufacturing quality, engineering requirements and practical project
                needs.
              </p>
            </div>
            <div className="mt-8">
              <ArrowLink to="/about" variant="outline">
                ABOUT OUR COMPANY
              </ArrowLink>
            </div>
          </div>
          <div className="relative">
            <div className="absolute -bottom-5 -left-5 -right-5 top-16 rounded-3xl bg-primary-soft" />
            <img
              src={storageImage.url}
              alt="Hot water storage tank from Chennai Equipments’ product portfolio"
              className="relative aspect-[4/4.2] w-full rounded-3xl object-cover"
              width={1024}
              height={1024}
              loading="lazy"
            />
            <div className="absolute bottom-6 left-6 right-6 rounded-xl bg-dark/95 p-5 text-dark-foreground backdrop-blur">
              <p className="text-xs font-bold tracking-widest text-primary">MANUFACTURING FOCUS</p>
              <p className="mt-2 text-lg font-bold">Equipment built around your application.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-secondary py-20 sm:py-24">
        <div className="site-container">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <SectionHeading
              eyebrow="Product range"
              title="Our Industrial Equipment Solutions"
              description="Explore equipment designed for industrial water treatment, wastewater treatment and process applications."
            />
            <Link
              to="/products"
              className="inline-flex items-center gap-2 text-xs font-extrabold text-primary-dark hover:underline"
            >
              VIEW ALL PRODUCTS <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24">
        <div className="site-container">
          <SectionHeading
            eyebrow="From requirement to equipment"
            title="Our Manufacturing Capabilities"
            description="Manufacturing, fabrication and project-related support for industrial equipment requirements."
            align="center"
          />
          <div className="mt-12 grid gap-px overflow-hidden rounded-2xl border bg-border sm:grid-cols-2 lg:grid-cols-3">
            {CAPABILITIES.map(({ title, description, icon: Icon }, index) => (
              <div
                key={title}
                className="group bg-card p-7 transition-colors hover:bg-primary-soft"
              >
                <div className="flex items-start justify-between">
                  <Icon className="size-7 text-primary" />
                  <span className="text-xs font-bold text-muted-foreground">0{index + 1}</span>
                </div>
                <h3 className="mt-6 text-lg font-extrabold">{title}</h3>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">{description}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 text-center">
            <ArrowLink to="/contact" search={{}}>
              DISCUSS YOUR PROJECT
            </ArrowLink>
          </div>
        </div>
      </section>

      <section className="bg-dark py-20 text-dark-foreground sm:py-24">
        <div className="site-container">
          <SectionHeading
            eyebrow="Why choose us"
            title="Why Choose Chennai Equipments?"
            description="Practical manufacturing support with attention to your application and project requirements."
            light
          />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              "Established in 2016",
              "Chennai-Based Manufacturing",
              "Multiple Equipment Categories",
              "Quality-Focused Manufacturing",
              "Industrial Application Knowledge",
              "Project-Related Support",
            ].map((title, index) => (
              <div
                key={title}
                className="rounded-xl border border-dark-foreground/12 p-6 transition-colors hover:border-primary/50"
              >
                <Check className="size-6 text-primary" />
                <h3 className="mt-5 text-lg font-bold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-dark-foreground/55">
                  {
                    [
                      "An established industrial equipment manufacturing company.",
                      "Based in Chennai with a focus on industrial customer requirements.",
                      "Eight equipment categories across treatment and process applications.",
                      "Engineering requirements and practical project needs guide our work.",
                      "Equipment discussions grounded in the intended application.",
                      "Support for manufacturing, erection, commissioning, spares and maintenance.",
                    ][index]
                  }
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24">
        <div className="site-container">
          <SectionHeading
            eyebrow="Industries we serve"
            title="Industrial Equipment for Diverse Applications"
            description="Equipment solutions for industrial customers, project teams and engineering requirements."
          />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {INDUSTRIES.map(({ title, description, icon: Icon }) => (
              <Link
                to="/industries"
                key={title}
                className="group rounded-2xl border bg-card p-7 transition-all hover:border-primary/40 hover:shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <div className="grid size-12 place-items-center rounded-xl bg-primary-soft">
                    <Icon className="size-6 text-primary-dark" />
                  </div>
                  <ArrowRight className="size-5 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
                </div>
                <h3 className="mt-6 text-lg font-extrabold">{title}</h3>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">{description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-secondary py-20 sm:py-24">
        <div className="site-container">
          <SectionHeading
            eyebrow="Projects & experience"
            title="Our Projects and Manufacturing Work"
            description="Real project entries are published only after project details are verified. The equipment photographs below come from our existing product portfolio."
          />
          {projects.length ? (
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {projects.slice(0, 3).map((project) => (
                <article key={project.id} className="overflow-hidden rounded-2xl border bg-card">
                  {project.images[0] ? (
                    <img
                      src={project.images[0]}
                      alt={project.name}
                      className="aspect-[4/3] w-full object-cover"
                      loading="lazy"
                    />
                  ) : null}
                  <div className="p-6">
                    <h3 className="text-lg font-bold">{project.name}</h3>
                    <p className="mt-2 text-sm text-muted-foreground">{project.location}</p>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-12">
              <div className="grid gap-5 sm:grid-cols-3">
                {products.slice(0, 3).map((product) => (
                  <Link
                    to="/products/$slug"
                    params={{ slug: product.slug }}
                    key={product.id}
                    className="group relative overflow-hidden rounded-2xl bg-card"
                  >
                    <img
                      src={product.image_url}
                      alt={`${product.name} equipment`}
                      className="aspect-[4/3] w-full object-cover transition-transform group-hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-dark/85 p-4 text-sm font-bold text-dark-foreground">
                      {product.name}
                    </div>
                  </Link>
                ))}
              </div>
              <div className="mt-6">
                <EmptyState
                  title="Verified project details are being prepared"
                  description="No client names, project statistics or testimonials are shown without verification. Contact us to discuss the equipment relevant to your application."
                />
              </div>
            </div>
          )}
          <div className="mt-8">
            <ArrowLink to="/projects" variant="outline">
              EXPLORE PROJECTS
            </ArrowLink>
          </div>
        </div>
      </section>

      <CtaSection />

      <section className="py-20 sm:py-24">
        <div className="site-container grid gap-12 lg:grid-cols-[.85fr_1.15fr] lg:gap-20">
          <div>
            <SectionHeading
              eyebrow="Contact our team"
              title="Let’s Discuss Your Industrial Requirements"
              description="Share your application and project needs. You can also call or start a WhatsApp enquiry."
            />
            <div className="mt-8 space-y-4">
              <a
                href={`tel:${COMPANY.phoneHref}`}
                onClick={() => trackConversion("call_click")}
                className="flex items-center gap-4 rounded-xl border p-4 hover:border-primary"
              >
                <Phone className="size-5 text-primary" />
                <span>
                  <span className="block text-xs text-muted-foreground">Call our team</span>
                  <strong className="mt-1 block text-sm">{COMPANY.phoneDisplay}</strong>
                </span>
              </a>
              <a
                href={whatsappUrl()}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-4 rounded-xl border p-4 hover:border-primary"
              >
                <MessageCircle className="size-5 text-primary" />
                <span>
                  <span className="block text-xs text-muted-foreground">WhatsApp</span>
                  <strong className="mt-1 block text-sm">Start an equipment enquiry</strong>
                </span>
              </a>
            </div>
          </div>
          <EnquiryForm products={products.map((product) => product.name)} />
        </div>
      </section>
    </>
  );
}
