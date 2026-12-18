import { ArrowRight, MessageCircle } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { whatsappUrl, trackConversion } from "@/lib/whatsapp";

export function CtaSection({
  title = "Looking for Reliable Industrial Equipment?",
  description = "Tell us about your industrial equipment requirements. Our team can discuss suitable equipment solutions and quotation requirements.",
  product,
}: {
  title?: string;
  description?: string;
  product?: string;
}) {
  return (
    <section className="bg-primary-soft py-16 sm:py-20">
      <div className="site-container">
        <div className="relative overflow-hidden rounded-3xl bg-primary-dark px-6 py-12 text-primary-foreground sm:px-12 lg:flex lg:items-center lg:justify-between lg:gap-12">
          <div className="industrial-grid absolute inset-0 opacity-20" />
          <div className="relative max-w-2xl">
            <span className="eyebrow text-primary-foreground/70">Start a conversation</span>
            <h2 className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl">{title}</h2>
            <p className="mt-4 text-sm leading-6 text-primary-foreground/75 sm:text-base">
              {description}
            </p>
          </div>
          <div className="relative mt-8 flex flex-col gap-3 sm:flex-row lg:mt-0 lg:shrink-0">
            <Link
              to="/contact"
              search={product ? { product } : {}}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-background px-6 text-xs font-extrabold tracking-wide text-primary-dark transition-transform hover:-translate-y-0.5"
            >
              REQUEST A QUOTE <ArrowRight className="size-4" />
            </Link>
            <a
              href={whatsappUrl(product)}
              target="_blank"
              rel="noreferrer"
              onClick={() => trackConversion("whatsapp_click", product)}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-primary-foreground/35 px-6 text-xs font-extrabold tracking-wide text-primary-foreground transition-colors hover:bg-primary-foreground/10"
            >
              <MessageCircle className="size-4" /> CHAT ON WHATSAPP
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
