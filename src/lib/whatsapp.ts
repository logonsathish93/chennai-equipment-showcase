import { COMPANY } from "./content";

export function whatsappUrl(
  product = "Industrial equipment solutions",
  company = "",
  location = "",
) {
  const message = `Hello Chennai Equipments,\n\nI am interested in your industrial equipment solutions.\n\nProduct: ${product}\nCompany: ${company}\nLocation: ${location}\n\nPlease share the product details and quotation.`;
  return `https://wa.me/919952961625?text=${encodeURIComponent(message)}`;
}

export function trackConversion(
  event: "call_click" | "whatsapp_click" | "form_submission" | "profile_download",
  label?: string,
) {
  if (typeof window === "undefined") return;
  const target = window as typeof window & { dataLayer?: Array<Record<string, string>> };
  target.dataLayer = target.dataLayer ?? [];
  target.dataLayer.push({ event, label: label ?? COMPANY.name });
}
