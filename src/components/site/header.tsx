import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronDown, Mail, MapPin, Menu, MessageCircle, Phone, X } from "lucide-react";
import logo from "@/assets/chennai-equipments-logo.png.asset.json";
import { COMPANY, NAVIGATION } from "@/lib/content";
import { useSuspenseQuery } from "@tanstack/react-query";
import { productsQueryOptions } from "@/lib/public-queries";
import { trackConversion, whatsappUrl } from "@/lib/whatsapp";

export function Header() {
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const { data: products } = useSuspenseQuery(productsQueryOptions());

  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className="relative z-50 bg-background">
      <div className="hidden bg-dark text-dark-foreground lg:block">
        <div className="site-container flex h-10 items-center justify-between text-[11px]">
          <a
            href={COMPANY.mapsUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 text-dark-foreground/70 hover:text-primary"
          >
            <MapPin className="size-3.5 text-primary" />
            {COMPANY.address}
          </a>
          <div className="flex items-center gap-6">
            <a
              href={`tel:${COMPANY.phoneHref}`}
              onClick={() => trackConversion("call_click")}
              className="inline-flex items-center gap-2 hover:text-primary"
            >
              <Phone className="size-3.5 text-primary" />
              {COMPANY.phoneDisplay}
            </a>
            <a
              href={`mailto:${COMPANY.email}`}
              className="inline-flex items-center gap-2 hover:text-primary"
            >
              <Mail className="size-3.5 text-primary" />
              {COMPANY.email}
            </a>
          </div>
        </div>
      </div>
      <div className="border-b bg-background/95 backdrop-blur">
        <div className="site-container flex h-[82px] items-center justify-between gap-6">
          <Link to="/" aria-label="Chennai Equipments home" className="shrink-0">
            <img
              src={logo.url}
              alt="Chennai Equipments — Your Equipments and Systems Partner"
              className="h-auto w-[174px] sm:w-[196px]"
              width={1728}
              height={576}
            />
          </Link>
          <nav aria-label="Main navigation" className="hidden items-center gap-5 xl:flex">
            {NAVIGATION.map((item) =>
              item.label === "Products" ? (
                <div key={item.to} className="group relative py-7">
                  <Link
                    to={item.to}
                    className="flex items-center gap-1 text-[12px] font-bold text-foreground transition-colors hover:text-primary-dark"
                  >
                    {item.label}
                    <ChevronDown className="size-3" />
                  </Link>
                  <div className="invisible absolute left-1/2 top-full w-64 -translate-x-1/2 translate-y-2 rounded-xl border bg-popover p-2 opacity-0 shadow-xl transition-all group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
                    {products.map((product) => (
                      <Link
                        key={product.id}
                        to="/products/$slug"
                        params={{ slug: product.slug }}
                        className="block rounded-lg px-4 py-2.5 text-xs font-semibold hover:bg-primary-soft hover:text-primary-dark"
                      >
                        {product.name}
                      </Link>
                    ))}
                  </div>
                </div>
              ) : (
                <Link
                  key={item.to}
                  to={item.to}
                  activeProps={{ className: "text-primary-dark" }}
                  className="text-[12px] font-bold text-foreground transition-colors hover:text-primary-dark"
                >
                  {item.label}
                </Link>
              ),
            )}
          </nav>
          <div className="flex items-center gap-2">
            <Link
              to="/contact"
              search={{}}
              className="hidden h-11 items-center rounded-md bg-primary px-5 text-[11px] font-extrabold tracking-wide text-primary-foreground transition-colors hover:bg-primary-dark sm:inline-flex"
            >
              GET A QUOTE
            </Link>
            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              className="grid size-11 place-items-center rounded-md border xl:hidden"
              aria-expanded={open}
              aria-controls="mobile-navigation"
              aria-label={open ? "Close menu" : "Open menu"}
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </div>
      {open ? (
        <div
          id="mobile-navigation"
          className="absolute left-0 right-0 top-full max-h-[calc(100vh-82px)] overflow-y-auto border-b bg-background p-4 shadow-xl xl:hidden"
        >
          <nav className="mx-auto max-w-xl" aria-label="Mobile navigation">
            {NAVIGATION.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="block border-b px-3 py-3.5 text-sm font-bold hover:bg-primary-soft hover:text-primary-dark"
              >
                {item.label}
              </Link>
            ))}
            <div className="grid gap-3 pt-5 sm:grid-cols-2">
              <Link
                to="/contact"
                search={{}}
                className="inline-flex h-12 items-center justify-center rounded-md bg-primary px-4 text-xs font-extrabold text-primary-foreground"
              >
                GET A QUOTE
              </Link>
              <a
                href={whatsappUrl()}
                target="_blank"
                rel="noreferrer"
                onClick={() => trackConversion("whatsapp_click")}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-primary px-4 text-xs font-extrabold text-primary-dark"
              >
                <MessageCircle className="size-4" />
                WHATSAPP ENQUIRY
              </a>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
