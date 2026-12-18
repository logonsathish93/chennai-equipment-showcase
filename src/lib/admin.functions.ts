import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { requireAdmin } from "./admin.server";
import type { Faq } from "./types";

const stringList = z.array(z.string().trim().max(500)).max(40);
const faqList = z
  .array(z.tuple([z.string().trim().min(1).max(300), z.string().trim().min(1).max(1500)]))
  .max(20);

const productInput = z.object({
  id: z.string().uuid().optional(),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens")
    .max(120),
  name: z.string().trim().min(2).max(160),
  summary: z.string().trim().max(500),
  description: z.string().trim().max(4000),
  image_url: z.string().trim().max(1000),
  gallery: stringList,
  features: stringList,
  applications: stringList,
  industries: stringList,
  configurations: stringList,
  faqs: faqList,
  related_slugs: z.array(z.string().regex(/^[a-z0-9-]+$/)).max(8),
  meta_title: z.string().trim().max(180),
  meta_description: z.string().trim().max(320),
  published: z.boolean(),
  sort_order: z.number().int().min(0).max(10000),
  specifications: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(180),
        value: z.string().trim().min(1).max(500),
        sort_order: z.number().int().min(0).max(10000),
      }),
    )
    .max(60),
});

const projectInput = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2).max(180),
  location: z.string().trim().max(180),
  equipment_supplied: z.string().trim().max(500),
  application: z.string().trim().max(500),
  description: z.string().trim().max(4000),
  images: z.array(z.string().trim().max(1000)).max(12),
  published: z.boolean(),
  sort_order: z.number().int().min(0).max(10000),
});

export const claimAdminAccess = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.rpc("claim_admin_invitation");
    if (error) return { isAdmin: false };
    const { data: existingRole } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    return { isAdmin: data === true || existingRole === true };
  });

export const getAdminWorkspace = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireAdmin(context.supabase, context.userId);
    const [productsResult, specificationsResult, projectsResult] = await Promise.all([
      context.supabase.from("products").select("*").order("sort_order").order("created_at"),
      context.supabase
        .from("product_specifications")
        .select("*")
        .order("sort_order")
        .order("created_at"),
      context.supabase
        .from("projects")
        .select("*")
        .order("sort_order")
        .order("created_at", { ascending: false }),
    ]);
    if (productsResult.error) throw productsResult.error;
    if (specificationsResult.error) throw specificationsResult.error;
    if (projectsResult.error) throw projectsResult.error;

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const storagePaths = [
      ...productsResult.data.flatMap((item) => [item.image_url, ...item.gallery]),
      ...projectsResult.data.flatMap((item) => item.images),
    ]
      .filter((url) => url.startsWith("storage://"))
      .map((url) => url.slice(10));
    const { data: signed } = storagePaths.length
      ? await supabaseAdmin.storage
          .from("website-assets")
          .createSignedUrls([...new Set(storagePaths)], 60 * 60 * 24 * 7)
      : { data: [] };
    const signedMap = new Map<string, string>();
    for (const item of signed ?? []) {
      if (item.path && item.signedUrl) signedMap.set(`storage://${item.path}`, item.signedUrl);
    }
    return {
      products: productsResult.data.map((product) => ({
        ...product,
        faqs: Array.isArray(product.faqs) ? (product.faqs as Faq[]) : [],
      })),
      specifications: specificationsResult.data,
      projects: projectsResult.data,
      signedImages: Object.fromEntries(signedMap),
    };
  });

export const saveProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((value) => productInput.parse(value))
  .handler(async ({ context, data }) => {
    await requireAdmin(context.supabase, context.userId);
    const { id, specifications, ...values } = data;
    const payload = { ...values, ...(id ? { id } : {}) };
    const { data: product, error } = await context.supabase
      .from("products")
      .upsert(payload)
      .select("id")
      .single();
    if (error) throw error;

    const { error: deleteError } = await context.supabase
      .from("product_specifications")
      .delete()
      .eq("product_id", product.id);
    if (deleteError) throw deleteError;
    if (specifications.length) {
      const { error: specificationError } = await context.supabase
        .from("product_specifications")
        .insert(
          specifications.map((specification) => ({ ...specification, product_id: product.id })),
        );
      if (specificationError) throw specificationError;
    }
    return { ok: true, id: product.id };
  });

export const deleteProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((value) => z.object({ id: z.string().uuid() }).parse(value))
  .handler(async ({ context, data }) => {
    await requireAdmin(context.supabase, context.userId);
    const { error } = await context.supabase.from("products").delete().eq("id", data.id);
    if (error) throw error;
    return { ok: true };
  });

export const saveProject = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((value) => projectInput.parse(value))
  .handler(async ({ context, data }) => {
    await requireAdmin(context.supabase, context.userId);
    const { id, ...values } = data;
    const { error } = await context.supabase
      .from("projects")
      .upsert({ ...values, ...(id ? { id } : {}) });
    if (error) throw error;
    return { ok: true };
  });

export const deleteProject = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((value) => z.object({ id: z.string().uuid() }).parse(value))
  .handler(async ({ context, data }) => {
    await requireAdmin(context.supabase, context.userId);
    const { error } = await context.supabase.from("projects").delete().eq("id", data.id);
    if (error) throw error;
    return { ok: true };
  });

export const getAdminEnquiries = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((value) => z.object({ page: z.number().int().min(1).max(100000) }).parse(value))
  .handler(async ({ context, data }) => {
    await requireAdmin(context.supabase, context.userId);
    const from = (data.page - 1) * 20;
    const {
      data: enquiries,
      count,
      error,
    } = await context.supabase
      .from("enquiries")
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false })
      .order("id")
      .range(from, from + 19);
    if (error) throw error;
    return { enquiries, count: count ?? 0 };
  });

export const updateEnquiryStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((value) =>
    z
      .object({
        id: z.string().uuid(),
        status: z.enum(["new", "contacted", "quoted", "closed", "spam"]),
      })
      .parse(value),
  )
  .handler(async ({ context, data }) => {
    await requireAdmin(context.supabase, context.userId);
    const { error } = await context.supabase
      .from("enquiries")
      .update({ status: data.status })
      .eq("id", data.id);
    if (error) throw error;
    return { ok: true };
  });
