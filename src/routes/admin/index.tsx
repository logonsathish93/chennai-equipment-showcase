import { useEffect, useState, type ReactNode } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Boxes,
  ChevronLeft,
  ChevronRight,
  FolderKanban,
  LayoutDashboard,
  LoaderCircle,
  LogOut,
  Mail,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import {
  claimAdminAccess,
  deleteProduct,
  deleteProject,
  getAdminEnquiries,
  getAdminWorkspace,
  updateEnquiryStatus,
} from "@/lib/admin.functions";
import { useAuth } from "@/hooks/use-auth";
import { pageHead } from "@/lib/seo";
import { Button } from "@/components/ui/button";
import { ProductEditor, ProjectEditor } from "@/components/admin/editors";
import type { ProductWithSpecifications, EnquiryStatus } from "@/lib/types";
import { toast } from "sonner";
import logo from "@/assets/chennai-equipments-logo.png.asset.json";

export const Route = createFileRoute("/admin/")({
  validateSearch: z.object({
    tab: z.string().default("overview"),
    page: z.number().default(1).catch(1),
  }),
  head: () =>
    pageHead(
      "Admin Workspace | Chennai Equipments",
      "Manage Chennai Equipments products, projects, specifications and enquiries.",
      "/admin",
      true,
    ),
  component: AdminPage,
});

function AdminPage() {
  const { tab, page } = Route.useSearch();
  const { session, loading } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [productEditor, setProductEditor] = useState<string | null>(null);
  const [projectEditor, setProjectEditor] = useState<string | null>(null);
  useEffect(() => {
    if (!loading && !session) void navigate({ to: "/admin/login" });
  }, [loading, session, navigate]);
  const access = useQuery({
    queryKey: ["admin-access", session?.user.id],
    queryFn: () => claimAdminAccess(),
    enabled: Boolean(session),
    retry: false,
  });
  const workspace = useQuery({
    queryKey: ["admin-workspace"],
    queryFn: () => getAdminWorkspace(),
    enabled: access.data?.isAdmin === true,
    retry: false,
  });
  const enquiries = useQuery({
    queryKey: ["admin-enquiries", page],
    queryFn: () => getAdminEnquiries({ data: { page } }),
    enabled: access.data?.isAdmin === true,
    retry: false,
  });
  const runDeleteProduct = useServerMutation(deleteProduct, ["admin-workspace"]);
  const runDeleteProject = useServerMutation(deleteProject, ["admin-workspace"]);
  const runStatus = useServerMutation(updateEnquiryStatus, ["admin-enquiries"]);

  if (loading || access.isLoading)
    return (
      <AdminFrame>
        <div className="grid min-h-[60vh] place-items-center">
          <LoaderCircle className="size-8 animate-spin text-primary" />
        </div>
      </AdminFrame>
    );
  if (!session) return null;
  if (access.data?.isAdmin !== true)
    return (
      <AdminFrame>
        <div className="mx-auto mt-20 max-w-lg rounded-2xl border bg-card p-8 text-center">
          <h1 className="text-2xl font-extrabold">Administrator access is not assigned</h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Your account is signed in, but this email address has not been invited to manage the
            website. Contact the website owner.
          </p>
          <Button className="mt-6" variant="outline" onClick={() => void signOut()}>
            Sign out
          </Button>
        </div>
      </AdminFrame>
    );
  if (workspace.isLoading)
    return (
      <AdminFrame>
        <div className="grid min-h-[60vh] place-items-center">
          <LoaderCircle className="size-8 animate-spin text-primary" />
        </div>
      </AdminFrame>
    );
  if (workspace.error || !workspace.data)
    return (
      <AdminFrame>
        <div className="mx-auto mt-20 max-w-lg rounded-2xl border p-8 text-center">
          <h1 className="text-xl font-bold">The workspace could not be loaded</h1>
          <Button className="mt-5" onClick={() => void workspace.refetch()}>
            Try again
          </Button>
        </div>
      </AdminFrame>
    );

  const data = workspace.data;
  const activeTab = ["overview", "products", "projects", "enquiries"].includes(tab)
    ? tab
    : "overview";
  const selectedProduct =
    productEditor && productEditor !== "new"
      ? data.products.find((product) => product.id === productEditor)
      : undefined;
  const selectedProject =
    projectEditor && projectEditor !== "new"
      ? data.projects.find((project) => project.id === projectEditor)
      : undefined;
  const totalPages = Math.max(1, Math.ceil((enquiries.data?.count ?? 0) / 20));

  return (
    <AdminFrame>
      <div className="site-container py-8 lg:py-12">
        <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
          <aside>
            <nav className="grid grid-cols-2 gap-2 lg:grid-cols-1" aria-label="Admin sections">
              {[
                { id: "overview", label: "Overview", icon: LayoutDashboard },
                { id: "products", label: "Products", icon: Boxes },
                { id: "projects", label: "Projects", icon: FolderKanban },
                { id: "enquiries", label: "Enquiries", icon: Mail },
              ].map(({ id, label, icon: Icon }) => (
                <Link
                  key={id}
                  to="/admin"
                  search={{ tab: id, page: 1 }}
                  className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-bold ${activeTab === id ? "bg-primary text-primary-foreground" : "bg-card hover:bg-primary-soft"}`}
                >
                  <Icon className="size-4" />
                  {label}
                </Link>
              ))}
            </nav>
          </aside>
          <div className="min-w-0">
            {activeTab === "overview" ? (
              <section>
                <AdminHeading
                  eyebrow="Overview"
                  title="Website at a glance"
                  description="Manage the content visitors see and review incoming quotation requests."
                />
                <div className="mt-8 grid gap-4 sm:grid-cols-3">
                  {[
                    { label: "Products", value: data.products.length },
                    { label: "Project entries", value: data.projects.length },
                    { label: "Total enquiries", value: enquiries.data?.count ?? 0 },
                  ].map((item) => (
                    <div key={item.label} className="rounded-2xl border bg-card p-6">
                      <p className="text-sm text-muted-foreground">{item.label}</p>
                      <p className="mt-3 text-4xl font-extrabold">{item.value}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-8 rounded-2xl bg-primary-soft p-7">
                  <h2 className="text-xl font-extrabold">Keep every claim verified</h2>
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                    Add only real project details and confirmed technical specifications.
                    Unpublishing an item hides it without deleting its content.
                  </p>
                  <div className="mt-5 flex gap-3">
                    <Button onClick={() => setProductEditor("new")}>
                      <Plus />
                      Add product
                    </Button>
                    <Button variant="outline" onClick={() => setProjectEditor("new")}>
                      <Plus />
                      Add project
                    </Button>
                  </div>
                </div>
              </section>
            ) : null}
            {activeTab === "products" ? (
              <section>
                <AdminHeading
                  eyebrow="Catalogue"
                  title="Products & specifications"
                  description="Edit product content, images, FAQs, SEO details and verified technical specifications."
                  action={() => setProductEditor("new")}
                  actionLabel="Add product"
                />
                <div className="mt-8 space-y-3">
                  {data.products.map((product) => (
                    <div
                      key={product.id}
                      className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-xl border bg-card p-4"
                    >
                      <div className="flex min-w-0 items-center gap-4">
                        <img
                          src={data.signedImages[product.image_url] ?? product.image_url}
                          alt=""
                          className="hidden size-16 shrink-0 rounded-lg object-cover sm:block"
                        />
                        <div className="min-w-0">
                          <h2 className="truncate font-extrabold">{product.name}</h2>
                          <p className="mt-1 text-xs text-muted-foreground">
                            /{product.slug} ·{" "}
                            {
                              data.specifications.filter(
                                (specification) => specification.product_id === product.id,
                              ).length
                            }{" "}
                            specifications · {product.published ? "Published" : "Unpublished"}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setProductEditor(product.id)}
                          aria-label={`Edit ${product.name}`}
                        >
                          <Pencil />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            if (
                              window.confirm(
                                `Delete ${product.name}? This also deletes its specifications.`,
                              )
                            )
                              runDeleteProduct.mutate({ data: { id: product.id } });
                          }}
                          aria-label={`Delete ${product.name}`}
                        >
                          <Trash2 />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}
            {activeTab === "projects" ? (
              <section>
                <AdminHeading
                  eyebrow="Verified work"
                  title="Projects"
                  description="Add real project names, locations, equipment supplied, applications and photographs."
                  action={() => setProjectEditor("new")}
                  actionLabel="Add project"
                />
                {data.projects.length ? (
                  <div className="mt-8 space-y-3">
                    {data.projects.map((project) => (
                      <div
                        key={project.id}
                        className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-xl border bg-card p-4"
                      >
                        <div className="min-w-0">
                          <h2 className="truncate font-extrabold">{project.name}</h2>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {project.location || "No location"} ·{" "}
                            {project.published ? "Published" : "Unpublished"}
                          </p>
                        </div>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setProjectEditor(project.id)}
                            aria-label={`Edit ${project.name}`}
                          >
                            <Pencil />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              if (window.confirm(`Delete ${project.name}?`))
                                runDeleteProject.mutate({ data: { id: project.id } });
                            }}
                            aria-label={`Delete ${project.name}`}
                          >
                            <Trash2 />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="mt-8 rounded-2xl border border-dashed bg-primary-soft p-10 text-center">
                    <FolderKanban className="mx-auto size-8 text-primary" />
                    <h2 className="mt-4 text-lg font-bold">No project entries yet</h2>
                    <p className="mt-2 text-sm text-muted-foreground">
                      Add the first verified project when real details are available.
                    </p>
                  </div>
                )}
              </section>
            ) : null}
            {activeTab === "enquiries" ? (
              <section>
                <AdminHeading
                  eyebrow="Leads"
                  title="Stored enquiries"
                  description="Newest enquiries first. Open the contact details and update the follow-up status."
                />
                {enquiries.isLoading ? (
                  <LoaderCircle className="mt-10 animate-spin text-primary" />
                ) : enquiries.data?.enquiries.length ? (
                  <div className="mt-8 space-y-4">
                    {enquiries.data.enquiries.map((enquiry) => (
                      <article key={enquiry.id} className="rounded-2xl border bg-card p-5">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                          <div>
                            <h2 className="text-lg font-extrabold">
                              {enquiry.name}
                              {enquiry.company_name ? (
                                <span className="font-normal text-muted-foreground">
                                  {" "}
                                  · {enquiry.company_name}
                                </span>
                              ) : null}
                            </h2>
                            <p className="mt-1 text-xs text-muted-foreground">
                              {new Date(enquiry.created_at).toLocaleString("en-IN")}
                            </p>
                          </div>
                          <select
                            aria-label={`Status for ${enquiry.name}`}
                            value={enquiry.status}
                            onChange={(event) =>
                              runStatus.mutate({
                                data: {
                                  id: enquiry.id,
                                  status: event.target.value as EnquiryStatus,
                                },
                              })
                            }
                            className="h-9 rounded-md border bg-background px-3 text-xs font-bold"
                          >
                            {["new", "contacted", "quoted", "closed", "spam"].map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
                          <p>
                            <strong>Product:</strong> {enquiry.product_interest || "General"}
                          </p>
                          <p>
                            <strong>Location:</strong> {enquiry.project_location || "Not provided"}
                          </p>
                          <p>
                            <strong>Capacity:</strong> {enquiry.required_capacity || "Not provided"}
                          </p>
                          <p>
                            <strong>Mobile:</strong>{" "}
                            <a className="text-primary-dark" href={`tel:${enquiry.mobile}`}>
                              {enquiry.mobile}
                            </a>
                          </p>
                          <p className="sm:col-span-2">
                            <strong>Email:</strong>{" "}
                            <a className="text-primary-dark" href={`mailto:${enquiry.email}`}>
                              {enquiry.email}
                            </a>
                          </p>
                        </div>
                        {enquiry.requirements ? (
                          <p className="mt-4 rounded-lg bg-secondary p-4 text-sm leading-6">
                            {enquiry.requirements}
                          </p>
                        ) : null}
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="mt-8 rounded-2xl border border-dashed p-10 text-center">
                    <Mail className="mx-auto size-8 text-primary" />
                    <h2 className="mt-4 text-lg font-bold">No enquiries yet</h2>
                    <p className="mt-2 text-sm text-muted-foreground">
                      Submitted website enquiries will appear here.
                    </p>
                  </div>
                )}
                {totalPages > 1 ? (
                  <div className="mt-7 flex items-center justify-between">
                    <Link
                      to="/admin"
                      search={{ tab: "enquiries", page: Math.max(1, page - 1) }}
                      className="inline-flex items-center gap-2 text-xs font-bold"
                      aria-disabled={page <= 1}
                    >
                      <ChevronLeft className="size-4" />
                      Previous
                    </Link>
                    <span className="text-xs text-muted-foreground">
                      Page {page} of {totalPages}
                    </span>
                    <Link
                      to="/admin"
                      search={{ tab: "enquiries", page: Math.min(totalPages, page + 1) }}
                      className="inline-flex items-center gap-2 text-xs font-bold"
                      aria-disabled={page >= totalPages}
                    >
                      Next
                      <ChevronRight className="size-4" />
                    </Link>
                  </div>
                ) : null}
              </section>
            ) : null}
          </div>
        </div>
      </div>
      {productEditor ? (
        <ProductEditor
          {...(selectedProduct
            ? {
                product: {
                  ...selectedProduct,
                  specifications: data.specifications.filter(
                    (item) => item.product_id === selectedProduct.id,
                  ),
                },
              }
            : {})}
          specifications={
            selectedProduct
              ? data.specifications.filter((item) => item.product_id === selectedProduct.id)
              : []
          }
          signedImages={data.signedImages}
          onClose={() => setProductEditor(null)}
        />
      ) : null}
      {projectEditor ? (
        <ProjectEditor
          {...(selectedProject ? { project: selectedProject } : {})}
          signedImages={data.signedImages}
          onClose={() => setProjectEditor(null)}
        />
      ) : null}
    </AdminFrame>
  );
}

function AdminFrame({ children }: { children: ReactNode }) {
  return (
    <main className="min-h-screen bg-secondary">
      <header className="border-b bg-background">
        <div className="site-container flex h-20 items-center justify-between">
          <Link to="/" className="flex items-center gap-4">
            <img
              src={logo.url}
              alt="Chennai Equipments"
              className="w-44"
              width={1728}
              height={576}
            />
            <span className="hidden rounded-md bg-primary-soft px-2 py-1 text-[10px] font-extrabold text-primary-dark sm:inline">
              ADMIN
            </span>
          </Link>
          <Button variant="ghost" size="sm" onClick={() => void signOut()}>
            <LogOut />
            Sign out
          </Button>
        </div>
      </header>
      {children}
    </main>
  );
}
async function signOut() {
  const { supabase } = await import("@/integrations/supabase/client");
  await supabase.auth.signOut();
  window.location.href = "/admin/login";
}
function AdminHeading({
  eyebrow,
  title,
  description,
  action,
  actionLabel,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: () => void;
  actionLabel?: string;
}) {
  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h1 className="mt-3 text-3xl font-extrabold">{title}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p>
      </div>
      {action ? (
        <Button onClick={action}>
          <Plus />
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
}
function useServerMutation<TVariables, TResult>(
  fn: (variables: TVariables) => Promise<TResult>,
  keys: string[],
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: keys });
      await queryClient.invalidateQueries({ queryKey: ["public-products"] });
      await queryClient.invalidateQueries({ queryKey: ["public-projects"] });
      toast.success("Changes saved");
    },
    onError: (error) =>
      toast.error(error instanceof Error ? error.message : "The change could not be saved"),
  });
}
