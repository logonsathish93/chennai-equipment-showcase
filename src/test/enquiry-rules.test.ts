import { describe, expect, it } from "vitest";
import { enquirySchema } from "@/lib/enquiry-validation";
import { whatsappUrl } from "@/lib/whatsapp";

const valid = {
  name: "Sathish Kumar",
  company_name: "Example Engineering",
  mobile: "+91 98765 43210",
  email: "buyer@example.com",
  product_interest: "Storage Tanks",
  project_location: "Chennai",
  required_capacity: "",
  requirements: "",
};

describe("enquiry validation", () => {
  it("requires a real name", () => {
    expect(enquirySchema.safeParse({ ...valid, name: "" }).success).toBe(false);
  });
  it("rejects an invalid email", () => {
    expect(enquirySchema.safeParse({ ...valid, email: "not-an-email" }).success).toBe(false);
  });
  it("rejects letters in a mobile number", () => {
    expect(enquirySchema.safeParse({ ...valid, mobile: "call me now" }).success).toBe(false);
  });
  it("accepts a complete valid enquiry", () => {
    expect(enquirySchema.safeParse(valid).success).toBe(true);
  });
  it("limits free-text requirements", () => {
    expect(enquirySchema.safeParse({ ...valid, requirements: "x".repeat(3001) }).success).toBe(
      false,
    );
  });
});

describe("WhatsApp quotation template", () => {
  it("uses the brief's product, company and location fields", () => {
    const url = whatsappUrl("RO Systems", "Example Engineering", "Ambattur");
    const message = new URL(url).searchParams.get("text");
    expect(message).toBe(
      "Hello Chennai Equipments,\n\nI am interested in your industrial equipment solutions.\n\nProduct: RO Systems\nCompany: Example Engineering\nLocation: Ambattur\n\nPlease share the product details and quotation.",
    );
  });
});
