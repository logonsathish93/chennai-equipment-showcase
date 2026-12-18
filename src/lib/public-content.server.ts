import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type {
  Faq,
  Product,
  ProductSpecification,
  ProductWithSpecifications,
  Project,
} from "./types";

function createPublicClient() {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Website content service is not configured");

  return createClient<Database>(url, key, {
    global: {
      fetch: (input, init) => {
        const headers = new Headers(input instanceof Request ? input.headers : undefined);
        new Headers(init?.headers).forEach((value, name) => headers.set(name, value));
        if (headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
    auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
  });
}

function faqs(value: unknown): Faq[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (item): item is Faq =>
      Array.isArray(item) && typeof item[0] === "string" && typeof item[1] === "string",
  );
}

async function signImages(images: string[]) {
  const paths = [
    ...new Set(images.filter((url) => url.startsWith("storage://")).map((url) => url.slice(10))),
  ];
  if (paths.length === 0) return new Map<string, string>();
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.storage
    .from("website-assets")
    .createSignedUrls(paths, 60 * 60 * 24 * 7);
  if (error) throw error;
  return new Map(data.map((item) => [`storage://${item.path}`, item.signedUrl]));
}

async function resolveProduct(product: Product): Promise<Product> {
  const signed = await signImages([product.image_url, ...product.gallery]);
  return {
    ...product,
    image_url: signed.get(product.image_url) ?? product.image_url,
    gallery: product.gallery.map((url) => signed.get(url) ?? url),
  };
}

function productFromRow(row: Database["public"]["Tables"]["products"]["Row"]): Product {
  return { ...row, faqs: faqs(row.faqs) };
}

export async function readPublicProducts(): Promise<Product[]> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("published", true)
    .order("sort_order")
    .order("created_at");
  if (error) throw error;
  return Promise.all(data.map((row) => resolveProduct(productFromRow(row))));
}

export async function readPublicProduct(slug: string): Promise<ProductWithSpecifications | null> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const { data: specifications, error: specificationError } = await supabase
    .from("product_specifications")
    .select("*")
    .eq("product_id", data.id)
    .order("sort_order")
    .order("created_at");
  if (specificationError) throw specificationError;
  const product = await resolveProduct(productFromRow(data));
  return { ...product, specifications: specifications as ProductSpecification[] };
}

export async function readPublicProjects(): Promise<Project[]> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("published", true)
    .order("sort_order")
    .order("created_at", { ascending: false });
  if (error) throw error;
  const signed = await signImages(data.flatMap((project) => project.images));
  return data.map((project) => ({
    ...project,
    images: project.images.map((url) => signed.get(url) ?? url),
  }));
}
