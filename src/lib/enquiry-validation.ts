import { z } from "zod";

export const enquirySchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(100),
  company_name: z.string().trim().max(160).default(""),
  mobile: z
    .string()
    .trim()
    .regex(/^[+0-9()\s-]{7,20}$/, "Enter a valid mobile number"),
  email: z.string().trim().email("Enter a valid email address").max(255),
  product_interest: z.string().trim().max(160).default(""),
  project_location: z.string().trim().max(160).default(""),
  required_capacity: z.string().trim().max(160).default(""),
  requirements: z.string().trim().max(3000).default(""),
  website: z.string().max(200).optional(),
});
