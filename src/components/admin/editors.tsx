import { useState, type ReactNode } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { LoaderCircle, Plus, Trash2, X } from "lucide-react";
import { saveProduct, saveProject } from "@/lib/admin.functions";
import type { Faq, ProductWithSpecifications, Project } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ImageUpload } from "./image-upload";
import { toast } from "sonner";

type ProductDraft = {
  id?: string;
  slug: string;
  name: string;
  summary: string;
  description: string;
  image_url: string;
  gallery: string[];
  features: string[];
  applications: string[];
  industries: string[];
  configurations: string[];
  faqs: Faq[];
  related_slugs: string[];
  meta_title: string;
  meta_description: string;
  published: boolean;
  sort_order: number;
  specifications: Array<{ label: string; value: string; sort_order: number }>;
};

type ProjectDraft = {
  id?: string;
  name: string;
  location: string;
  equipment_supplied: string;
  application: string;
  description: string;
  images: string[];
  published: boolean;
  sort_order: number;
};

const emptyProduct: ProductDraft = {
  slug: "",
  name: "",
  summary: "",
  description: "",
  image_url: "",
  gallery: [],
  features: [],
  applications: [],
  industries: [],
  configurations: [],
  faqs: [],
  related_slugs: [],
  meta_title: "",
  meta_description: "",
  published: true,
  sort_order: 0,
  specifications: [],
};
const emptyProject: ProjectDraft = {
  name: "",
  location: "",
  equipment_supplied: "",
  application: "",
  description: "",
  images: [],
  published: true,
  sort_order: 0,
};

export function ProductEditor({
  product,
  specifications,
  signedImages,
  onClose,
}: {
  product?: ProductWithSpecifications;
  specifications: ProductWithSpecifications["specifications"];
  signedImages: Record<string, string>;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState<ProductDraft>(() =>
    product
      ? {
          id: product.id,
          slug: product.slug,
          name: product.name,
          summary: product.summary,
          description: product.description,
          image_url: product.image_url,
          gallery: product.gallery,
          features: product.features,
          applications: product.applications,
          industries: product.industries,
          configurations: product.configurations,
          faqs: product.faqs,
          related_slugs: product.related_slugs,
          meta_title: product.meta_title,
          meta_description: product.meta_description,
          published: product.published,
          sort_order: product.sort_order,
          specifications: specifications.map(({ label, value, sort_order }) => ({
            label,
            value,
            sort_order,
          })),
        }
      : emptyProduct,
  );
  const [preview, setPreview] = useState(
    product ? (signedImages[product.image_url] ?? product.image_url) : "",
  );
  const save = useServerFn(saveProduct);
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: save,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["admin-workspace"] });
      await queryClient.invalidateQueries({ queryKey: ["public-products"] });
      await queryClient.invalidateQueries({ queryKey: ["public-product"] });
      toast.success("Product saved");
      onClose();
    },
    onError: (error) =>
      toast.error(error instanceof Error ? error.message : "Product could not be saved"),
  });
  const set = <K extends keyof ProductDraft>(key: K, value: ProductDraft[K]) =>
    setDraft((current) => ({ ...current, [key]: value }));

  return (
    <EditorShell title={product ? `Edit ${product.name}` : "Add a product"} onClose={onClose}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          mutation.mutate({ data: draft });
        }}
        className="space-y-6"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            label="Product name"
            value={draft.name}
            onChange={(value) => set("name", value)}
            required
          />
          <TextField
            label="URL slug"
            value={draft.slug}
            onChange={(value) => set("slug", value.toLowerCase())}
            required
            hint="Example: storage-tanks"
          />
        </div>
        <AreaField
          label="Short description"
          value={draft.summary}
          onChange={(value) => set("summary", value)}
          rows={2}
        />
        <AreaField
          label="Product introduction"
          value={draft.description}
          onChange={(value) => set("description", value)}
          rows={5}
        />
        <ImageUpload
          value={draft.image_url}
          previewUrl={preview}
          onChange={(path, url) => {
            set("image_url", path);
            setPreview(url);
          }}
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <AreaField
            label="Features — one per line"
            value={draft.features.join("\n")}
            onChange={(value) => set("features", lines(value))}
          />
          <AreaField
            label="Applications — one per line"
            value={draft.applications.join("\n")}
            onChange={(value) => set("applications", lines(value))}
          />
          <AreaField
            label="Industries — one per line"
            value={draft.industries.join("\n")}
            onChange={(value) => set("industries", lines(value))}
          />
          <AreaField
            label="Configurations — one per line"
            value={draft.configurations.join("\n")}
            onChange={(value) => set("configurations", lines(value))}
          />
        </div>
        <div>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-extrabold">Technical specifications</h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Add only verified, product-specific values.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                set("specifications", [
                  ...draft.specifications,
                  { label: "", value: "", sort_order: draft.specifications.length },
                ])
              }
            >
              <Plus />
              Add specification
            </Button>
          </div>
          <div className="mt-4 space-y-3">
            {draft.specifications.map((specification, index) => (
              <div key={index} className="grid grid-cols-[1fr_1fr_auto] items-end gap-2">
                <TextField
                  label="Label"
                  value={specification.label}
                  onChange={(value) =>
                    set(
                      "specifications",
                      draft.specifications.map((item, itemIndex) =>
                        itemIndex === index ? { ...item, label: value } : item,
                      ),
                    )
                  }
                  required
                />
                <TextField
                  label="Value"
                  value={specification.value}
                  onChange={(value) =>
                    set(
                      "specifications",
                      draft.specifications.map((item, itemIndex) =>
                        itemIndex === index ? { ...item, value } : item,
                      ),
                    )
                  }
                  required
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() =>
                    set(
                      "specifications",
                      draft.specifications.filter((_, itemIndex) => itemIndex !== index),
                    )
                  }
                  aria-label="Remove specification"
                >
                  <Trash2 />
                </Button>
              </div>
            ))}
          </div>
        </div>
        <div>
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold">FAQs</h3>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => set("faqs", [...draft.faqs, ["", ""]])}
            >
              <Plus />
              Add FAQ
            </Button>
          </div>
          <div className="mt-4 space-y-4">
            {draft.faqs.map((faq, index) => (
              <div key={index} className="rounded-xl border p-4">
                <div className="flex items-start gap-2">
                  <div className="flex-1 space-y-3">
                    <TextField
                      label="Question"
                      value={faq[0]}
                      onChange={(value) =>
                        set(
                          "faqs",
                          draft.faqs.map((item, itemIndex) =>
                            itemIndex === index ? [value, item[1]] : item,
                          ),
                        )
                      }
                      required
                    />
                    <AreaField
                      label="Answer"
                      value={faq[1]}
                      onChange={(value) =>
                        set(
                          "faqs",
                          draft.faqs.map((item, itemIndex) =>
                            itemIndex === index ? [item[0], value] : item,
                          ),
                        )
                      }
                      rows={2}
                    />
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() =>
                      set(
                        "faqs",
                        draft.faqs.filter((_, itemIndex) => itemIndex !== index),
                      )
                    }
                    aria-label="Remove FAQ"
                  >
                    <Trash2 />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <AreaField
            label="Related product slugs — one per line"
            value={draft.related_slugs.join("\n")}
            onChange={(value) => set("related_slugs", lines(value))}
            rows={2}
          />
          <TextField
            label="Display order"
            type="number"
            value={String(draft.sort_order)}
            onChange={(value) => set("sort_order", Number(value))}
          />
          <TextField
            label="SEO title"
            value={draft.meta_title}
            onChange={(value) => set("meta_title", value)}
          />
          <AreaField
            label="SEO description"
            value={draft.meta_description}
            onChange={(value) => set("meta_description", value)}
            rows={2}
          />
        </div>
        <label className="flex items-center gap-3 text-sm font-semibold">
          <input
            type="checkbox"
            checked={draft.published}
            onChange={(event) => set("published", event.target.checked)}
            className="size-4 accent-primary"
          />
          Published on the website
        </label>
        <EditorActions pending={mutation.isPending} onClose={onClose} />
      </form>
    </EditorShell>
  );
}

export function ProjectEditor({
  project,
  signedImages,
  onClose,
}: {
  project?: Project;
  signedImages: Record<string, string>;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState<ProjectDraft>(() =>
    project
      ? {
          id: project.id,
          name: project.name,
          location: project.location,
          equipment_supplied: project.equipment_supplied,
          application: project.application,
          description: project.description,
          images: project.images,
          published: project.published,
          sort_order: project.sort_order,
        }
      : emptyProject,
  );
  const [preview, setPreview] = useState(
    project?.images[0] ? (signedImages[project.images[0]] ?? project.images[0]) : "",
  );
  const save = useServerFn(saveProject);
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: save,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["admin-workspace"] });
      await queryClient.invalidateQueries({ queryKey: ["public-projects"] });
      toast.success("Project saved");
      onClose();
    },
    onError: (error) =>
      toast.error(error instanceof Error ? error.message : "Project could not be saved"),
  });
  const set = <K extends keyof ProjectDraft>(key: K, value: ProjectDraft[K]) =>
    setDraft((current) => ({ ...current, [key]: value }));
  return (
    <EditorShell
      title={project ? `Edit ${project.name}` : "Add a verified project"}
      onClose={onClose}
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          mutation.mutate({ data: draft });
        }}
        className="space-y-6"
      >
        <div className="rounded-lg bg-primary-soft p-4 text-xs leading-5 text-primary-dark">
          Add only real project details. Do not invent client names, locations, statistics or
          outcomes.
        </div>
        <TextField
          label="Project name"
          value={draft.name}
          onChange={(value) => set("name", value)}
          required
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            label="Location"
            value={draft.location}
            onChange={(value) => set("location", value)}
          />
          <TextField
            label="Application"
            value={draft.application}
            onChange={(value) => set("application", value)}
          />
        </div>
        <AreaField
          label="Equipment supplied"
          value={draft.equipment_supplied}
          onChange={(value) => set("equipment_supplied", value)}
          rows={2}
        />
        <AreaField
          label="Project description"
          value={draft.description}
          onChange={(value) => set("description", value)}
          rows={5}
        />
        <ImageUpload
          label="Project photograph"
          value={draft.images[0] ?? ""}
          previewUrl={preview}
          onChange={(path, url) => {
            set("images", [path, ...draft.images.slice(1)]);
            setPreview(url);
          }}
        />
        <AreaField
          label="Additional image paths or URLs — one per line"
          value={draft.images.slice(1).join("\n")}
          onChange={(value) =>
            set("images", [...(draft.images[0] ? [draft.images[0]] : []), ...lines(value)])
          }
          rows={2}
        />
        <TextField
          label="Display order"
          type="number"
          value={String(draft.sort_order)}
          onChange={(value) => set("sort_order", Number(value))}
        />
        <label className="flex items-center gap-3 text-sm font-semibold">
          <input
            type="checkbox"
            checked={draft.published}
            onChange={(event) => set("published", event.target.checked)}
            className="size-4 accent-primary"
          />
          Published on the website
        </label>
        <EditorActions pending={mutation.isPending} onClose={onClose} />
      </form>
    </EditorShell>
  );
}

function EditorShell({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-dark/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="mx-auto my-4 max-w-4xl rounded-2xl bg-background p-5 shadow-2xl sm:p-8">
        <div className="mb-7 flex items-center justify-between border-b pb-5">
          <h2 className="text-2xl font-extrabold">{title}</h2>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onClose}
            aria-label="Close editor"
          >
            <X />
          </Button>
        </div>
        {children}
      </div>
    </div>
  );
}
function EditorActions({ pending, onClose }: { pending: boolean; onClose: () => void }) {
  return (
    <div className="sticky bottom-0 -mx-5 flex justify-end gap-3 border-t bg-background px-5 py-4 sm:-mx-8 sm:px-8">
      <Button type="button" variant="outline" onClick={onClose}>
        Cancel
      </Button>
      <Button type="submit" disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" /> : null}
        {pending ? "Saving…" : "Save changes"}
      </Button>
    </div>
  );
}
function TextField({
  label,
  value,
  onChange,
  required = false,
  type = "text",
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  type?: string;
  hint?: string;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required={required}
      />
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}
function AreaField({
  label,
  value,
  onChange,
  rows = 3,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Textarea value={value} onChange={(event) => onChange(event.target.value)} rows={rows} />
    </div>
  );
}
function lines(value: string) {
  return value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}
