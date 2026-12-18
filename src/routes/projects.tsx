import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { MapPin } from "lucide-react";
import { PageHero, SectionHeading, EmptyState } from "@/components/site/common";
import { CtaSection } from "@/components/site/cta-section";
import { productsQueryOptions, projectsQueryOptions } from "@/lib/public-queries";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/projects")({
  loader: ({ context }) => context.queryClient.ensureQueryData(projectsQueryOptions()),
  head: () =>
    pageHead(
      "Projects & Manufacturing Work | Chennai Equipments",
      "Explore verified project entries and equipment manufacturing work from Chennai Equipments. No fabricated client names, statistics or testimonials.",
      "/projects",
    ),
  component: ProjectsPage,
});

function ProjectsPage() {
  const { data: projects } = useSuspenseQuery(projectsQueryOptions());
  const { data: products } = useSuspenseQuery(productsQueryOptions());
  return (
    <>
      <PageHero
        eyebrow="Projects & experience"
        title="Our projects and manufacturing work"
        description="A verified record of equipment supplied, applications and manufacturing work. Project details are added only after verification."
      />
      <section className="py-20">
        <div className="site-container">
          {projects.length ? (
            <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {projects.map((project) => (
                <article key={project.id} className="overflow-hidden rounded-2xl border bg-card">
                  {project.images[0] ? (
                    <img
                      src={project.images[0]}
                      alt={project.name}
                      className="aspect-[4/3] w-full object-cover"
                    />
                  ) : (
                    <div className="industrial-grid aspect-[4/3] bg-primary-soft" />
                  )}
                  <div className="p-6">
                    <h2 className="text-xl font-extrabold">{project.name}</h2>
                    {project.location ? (
                      <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
                        <MapPin className="size-4 text-primary" />
                        {project.location}
                      </p>
                    ) : null}
                    <dl className="mt-5 space-y-3 text-sm">
                      <div>
                        <dt className="font-bold">Equipment supplied</dt>
                        <dd className="mt-1 text-muted-foreground">{project.equipment_supplied}</dd>
                      </div>
                      <div>
                        <dt className="font-bold">Application</dt>
                        <dd className="mt-1 text-muted-foreground">{project.application}</dd>
                      </div>
                    </dl>
                    <p className="mt-5 text-sm leading-6 text-muted-foreground">
                      {project.description}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <>
              <SectionHeading
                eyebrow="Equipment portfolio"
                title="Manufacturing work from our existing product range"
                description="These are product photographs already published by Chennai Equipments. They are not presented as named client projects."
              />
              <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {products.slice(0, 4).map((product) => (
                  <Link
                    key={product.id}
                    to="/products/$slug"
                    params={{ slug: product.slug }}
                    className="group overflow-hidden rounded-2xl border"
                  >
                    <img
                      src={product.image_url}
                      alt={`${product.name} equipment photograph`}
                      className="aspect-square w-full object-cover transition-transform group-hover:scale-105"
                      loading="lazy"
                    />
                    <p className="p-4 text-sm font-bold">{product.name}</p>
                  </Link>
                ))}
              </div>
              <div className="mt-10">
                <EmptyState
                  title="Verified project case studies will appear here"
                  description="The company can add real project names, locations, equipment supplied, applications and photographs through the protected admin workspace. No client names, statistics or testimonials have been invented."
                />
              </div>
            </>
          )}
        </div>
      </section>
      <CtaSection title="Discuss Your Equipment Project" />
    </>
  );
}
