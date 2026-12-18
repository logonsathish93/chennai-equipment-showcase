import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { enquirySchema } from "./enquiry-validation";
import { readPublicProduct, readPublicProducts, readPublicProjects } from "./public-content.server";

export const getPublicProducts = createServerFn({ method: "GET" }).handler(async () =>
  readPublicProducts(),
);

export const getPublicProduct = createServerFn({ method: "GET" })
  .inputValidator((value) =>
    z
      .object({
        slug: z
          .string()
          .regex(/^[a-z0-9-]+$/)
          .max(120),
      })
      .parse(value),
  )
  .handler(async ({ data }) => readPublicProduct(data.slug));

export const getPublicProjects = createServerFn({ method: "GET" }).handler(async () =>
  readPublicProjects(),
);

export const submitEnquiry = createServerFn({ method: "POST" })
  .inputValidator((value) => enquirySchema.parse(value))
  .handler(async ({ data }) => {
    const id = crypto.randomUUID();
    const { website, ...enquiry } = data;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("enquiries").insert({ id, ...enquiry });
    if (error)
      return {
        ok: false as const,
        message: "Your enquiry could not be saved. Please call or WhatsApp us instead.",
      };

    if (website) return { ok: true as const, id };

    const { notifyOwner } = await import("@lovable.dev/email-js");
    const notification = await notifyOwner(
      {
        subject: `New equipment enquiry from ${enquiry.name}`,
        text: [
          `Name: ${enquiry.name}`,
          `Company: ${enquiry.company_name || "Not provided"}`,
          `Mobile: ${enquiry.mobile}`,
          `Email: ${enquiry.email}`,
          `Product: ${enquiry.product_interest || "General equipment enquiry"}`,
          `Location: ${enquiry.project_location || "Not provided"}`,
          `Required capacity: ${enquiry.required_capacity || "Not provided"}`,
          "",
          "Project requirements:",
          enquiry.requirements || "Not provided",
          "",
          `Enquiry ID: ${id}`,
        ].join("\n"),
        replyTo: enquiry.email,
      },
      { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `equipment-enquiry-${id}` },
    );
    console.log("owner notification", JSON.stringify(notification));

    return { ok: true as const, id };
  });
