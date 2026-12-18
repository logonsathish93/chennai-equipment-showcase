import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Download, Mail, MapPin, Phone } from "lucide-react";
import { useSuspenseQuery } from "@tanstack/react-query";
import logo from "@/assets/chennai-equipments-logo.png.asset.json";
import profile from "@/assets/chennai-equipments-company-profile.pdf.asset.json";
import { trackConversion } from "@/lib/whatsapp";
import { COMPANY } from "@/lib/content";
import { productsQueryOptions } from "@/lib/public-queries";

export function Footer() {
  const { data: products } = useSuspenseQuery(productsQueryOptions());
  return (
    <footer className="bg-dark text-dark-foreground">
      <div className="site-container grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.3fr_.8fr_1fr_1.2fr] lg:gap-10">
        <div>
          <Link to="/" className="inline-block rounded-lg bg-background p-3">
            <img
              src={logo.url}
              alt="Chennai Equipments"
              className="w-[210px]"
              width={1728}
              height={576}
              loading="lazy"
            />
          </Link>
          <p className="mt-6 max-w-sm text-sm leading-6 text-dark-foreground/65">
            Industrial equipment manufacturing for water treatment, wastewater treatment and
            industrial process applications.
          </p>
          <p className="mt-4 text-xs font-bold tracking-[0.12em] text-primary">
            YOUR EQUIPMENTS AND SYSTEMS PARTNER
          </p>
          <a
            href={profile.url}
            download="chennai-equipments-company-profile.pdf"
            onClick={() => trackConversion("profile_download")}
            className="mt-6 inline-flex items-center gap-2 rounded-md border border-dark-foreground/20 px-4 py-3 text-[10px] font-extrabold tracking-wide text-dark-foreground transition-colors hover:border-primary hover:text-primary"
          >
            <Download className="size-4" />
            DOWNLOAD COMPANY PROFILE
          </a>
        </div>
        <div>
          <h2 className="text-sm font-extrabold">Quick Links</h2>
          <ul className="mt-5 space-y-3 text-sm text-dark-foreground/65">
            {[
              { label: "About Us", to: "/about" },
              { label: "Manufacturing", to: "/manufacturing" },
              { label: "Services", to: "/services" },
              { label: "Industries", to: "/industries" },
              { label: "Projects", to: "/projects" },
              { label: "Contact Us", to: "/contact" },
            ].map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="transition-colors hover:text-primary">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-extrabold">Our Products</h2>
          <ul className="mt-5 space-y-3 text-sm text-dark-foreground/65">
            {products.map((product) => (
              <li key={product.id}>
                <Link
                  to="/products/$slug"
                  params={{ slug: product.slug }}
                  className="transition-colors hover:text-primary"
                >
                  {product.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-extrabold">Contact Details</h2>
          <ul className="mt-5 space-y-4 text-sm text-dark-foreground/65">
            <li>
              <a
                href={`tel:${COMPANY.phoneHref}`}
                className="flex items-start gap-3 hover:text-primary"
              >
                <Phone className="mt-0.5 size-4 shrink-0 text-primary" />
                {COMPANY.phoneDisplay}
                <br />
              </a>
            </li>
            <li>
              <a
                href={`mailto:${COMPANY.email}`}
                className="flex items-start gap-3 break-all hover:text-primary"
              >
                <Mail className="mt-0.5 size-4 shrink-0 text-primary" />
                {COMPANY.email}
              </a>
            </li>
            <li>
              <a
                href={COMPANY.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-start gap-3 hover:text-primary"
              >
                <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>
                  {COMPANY.address}
                  <span className="mt-2 flex items-center gap-1 text-xs font-bold text-primary">
                    Open in Google Maps <ArrowUpRight className="size-3" />
                  </span>
                </span>
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-dark-foreground/10">
        <div className="site-container flex flex-col gap-3 py-5 text-xs text-dark-foreground/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Chennai Equipments. All Rights Reserved.</p>
          <Link to="/admin/login" className="w-fit transition-colors hover:text-primary">
            Website administration
          </Link>
        </div>
      </div>
    </footer>
  );
}
