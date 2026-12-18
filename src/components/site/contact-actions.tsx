import { MessageCircle, Phone } from "lucide-react";
import { COMPANY } from "@/lib/content";
import { trackConversion, whatsappUrl } from "@/lib/whatsapp";

export function ContactActions() {
  return (
    <>
      <a
        href={whatsappUrl()}
        target="_blank"
        rel="noreferrer"
        onClick={() => trackConversion("whatsapp_click")}
        className="fixed bottom-6 right-6 z-40 hidden items-center gap-2 rounded-full bg-primary px-5 py-3 text-xs font-extrabold text-primary-foreground shadow-xl transition-transform hover:-translate-y-1 sm:inline-flex"
        aria-label="Chat with Chennai Equipments on WhatsApp"
      >
        <MessageCircle className="size-5" />
        WHATSAPP
      </a>
      <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 border-t bg-background p-2 shadow-lg sm:hidden">
        <a
          href={`tel:${COMPANY.phoneHref}`}
          onClick={() => trackConversion("call_click")}
          className="inline-flex h-11 items-center justify-center gap-2 text-xs font-extrabold text-primary-dark"
        >
          <Phone className="size-4" />
          CALL NOW
        </a>
        <a
          href={whatsappUrl()}
          target="_blank"
          rel="noreferrer"
          onClick={() => trackConversion("whatsapp_click")}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-primary text-xs font-extrabold text-primary-foreground"
        >
          <MessageCircle className="size-4" />
          WHATSAPP
        </a>
      </div>
    </>
  );
}
