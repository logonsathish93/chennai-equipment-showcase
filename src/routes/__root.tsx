import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { ContactActions } from "@/components/site/contact-actions";
import { Toaster } from "@/components/ui/sonner";
import { productsQueryOptions } from "@/lib/public-queries";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQueryOptions()),
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Chennai Equipments | Industrial Equipment Manufacturer" },
      {
        name: "description",
        content:
          "Industrial water, wastewater and process equipment manufacturer in Chennai, Tamil Nadu.",
      },
      { name: "author", content: "Chennai Equipments and Systems Private Limited" },
      { property: "og:title", content: "Chennai Equipments" },
      { property: "og:description", content: "Your Equipments and Systems Partner." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...(import.meta.env["VITE_GOOGLE_SITE_VERIFICATION"]
        ? [
            {
              name: "google-site-verification",
              content: import.meta.env["VITE_GOOGLE_SITE_VERIFICATION"],
            },
          ]
        : []),
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const admin = pathname.startsWith("/admin") || pathname === "/reset-password";

  useEffect(() => {
    const id = import.meta.env["VITE_GA_MEASUREMENT_ID"];
    if (!id || document.querySelector("script[data-chennai-analytics]")) return;
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
    script.dataset["chennaiAnalytics"] = "true";
    document.head.appendChild(script);
    const target = window as typeof window & {
      dataLayer?: unknown[];
      gtag?: (...args: unknown[]) => void;
    };
    target.dataLayer = target.dataLayer ?? [];
    target.gtag = (...args: unknown[]) => target.dataLayer?.push(args);
    target.gtag("js", new Date());
    target.gtag("config", id);
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      {admin ? (
        <Outlet />
      ) : (
        <>
          <Header />
          <main>
            <Outlet />
          </main>
          <Footer />
          <ContactActions />
          <div className="h-16 sm:hidden" />
        </>
      )}
      <Toaster />
    </QueryClientProvider>
  );
}

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <p className="eyebrow">404</p>
        <h1 className="mt-4 text-4xl font-extrabold">Page not found</h1>
        <p className="mt-4 text-muted-foreground">
          The page may have moved. Return home or explore our industrial equipment range.
        </p>
        <div className="mt-7 flex justify-center gap-3">
          <Link
            to="/"
            className="rounded-md bg-primary px-5 py-3 text-xs font-bold text-primary-foreground"
          >
            Go home
          </Link>
          <Link to="/products" className="rounded-md border px-5 py-3 text-xs font-bold">
            View products
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-2xl font-extrabold">This page didn’t load</h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Please try again. You can also contact us by phone or WhatsApp for your equipment
          requirement.
        </p>
        <button
          onClick={() => {
            void router.invalidate();
            reset();
          }}
          className="mt-6 rounded-md bg-primary px-5 py-3 text-xs font-bold text-primary-foreground"
        >
          Try again
        </button>
      </div>
    </div>
  );
}
