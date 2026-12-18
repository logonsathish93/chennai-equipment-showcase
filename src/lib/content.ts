import {
  Boxes,
  Building2,
  Cable,
  Cog,
  Droplets,
  Factory,
  FlaskConical,
  Handshake,
  Layers3,
  Settings2,
  ShieldCheck,
  Wrench,
} from "lucide-react";

export const COMPANY = {
  name: "Chennai Equipments",
  legalName: "Chennai Equipments and Systems Private Limited",
  tagline: "Your Equipments and Systems Partner",
  phoneDisplay: "+91 99529 61625",
  phoneHref: "+919952961625",
  landlineDisplay: "044 2638 0029",
  landlineHref: "+914426380029",
  email: "sales@chennaiequipments.in",
  address: "#39, SIDCO Women Industrial Park, Kattur, Thirumullaivoyal, Chennai – 600062",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=SIDCO+Women+Industrial+Park+Kattur+Thirumullaivoyal+Chennai+600062",
  established: "2016",
} as const;

export const NAVIGATION = [
  { label: "Home", to: "/" },
  { label: "About Us", to: "/about" },
  { label: "Products", to: "/products" },
  { label: "Manufacturing", to: "/manufacturing" },
  { label: "Services", to: "/services" },
  { label: "Industries", to: "/industries" },
  { label: "Projects", to: "/projects" },
  { label: "Contact Us", to: "/contact" },
] as const;

export const CAPABILITIES = [
  {
    title: "Industrial equipment manufacturing",
    description:
      "Equipment requirements translated into practical manufacturing scopes for industrial applications.",
    icon: Factory,
  },
  {
    title: "Storage tank fabrication",
    description:
      "Tank fabrication aligned with the stored liquid, installation conditions and confirmed project requirements.",
    icon: Boxes,
  },
  {
    title: "Industrial piping & fabrication",
    description:
      "Related piping and fabrication considered as part of a coordinated equipment requirement.",
    icon: Cable,
  },
  {
    title: "Erection & commissioning",
    description:
      "Project-related erection and commissioning support discussed within the confirmed equipment scope.",
    icon: Cog,
  },
  {
    title: "FRP lining",
    description:
      "FRP lining requirements reviewed against the application and confirmed technical scope.",
    icon: Layers3,
  },
  {
    title: "Spares & maintenance support",
    description:
      "Support for equipment spares and maintenance requirements after project discussion.",
    icon: Wrench,
  },
] as const;

export const INDUSTRIES = [
  {
    title: "Water Treatment",
    description:
      "Filtration, RO, UF, dosing and related equipment for industrial water treatment requirements.",
    icon: Droplets,
  },
  {
    title: "Wastewater Treatment",
    description:
      "Clarification, dosing, storage and process equipment for wastewater treatment applications.",
    icon: ShieldCheck,
  },
  {
    title: "Chemical Processing",
    description:
      "Storage, agitation, dosing and evaporation equipment for chemical and process requirements.",
    icon: FlaskConical,
  },
  {
    title: "Manufacturing Industries",
    description:
      "Practical equipment solutions for manufacturing utilities and industrial process applications.",
    icon: Factory,
  },
  {
    title: "Engineering & EPC",
    description:
      "Equipment manufacturing support for engineering consultants, contractors and project teams.",
    icon: Handshake,
  },
  {
    title: "Industrial Process Applications",
    description:
      "Application-specific equipment requirements reviewed around the process and site conditions.",
    icon: Settings2,
  },
] as const;

export const SERVICES = [
  {
    title: "Equipment requirement discussion",
    description:
      "We begin with your application, process, capacity, site conditions and project scope.",
    icon: Handshake,
  },
  {
    title: "Manufacturing & fabrication",
    description:
      "Confirmed equipment requirements move into manufacturing with attention to practical project needs.",
    icon: Factory,
  },
  {
    title: "Erection & commissioning support",
    description:
      "Where included in scope, equipment erection and commissioning are coordinated for the project.",
    icon: Cog,
  },
  {
    title: "FRP lining & related fabrication",
    description:
      "Applicable lining, piping and fabrication requirements can be included in the project discussion.",
    icon: Layers3,
  },
  {
    title: "Spares & maintenance",
    description:
      "Share your existing equipment and service requirement to discuss relevant spares or support.",
    icon: Wrench,
  },
  {
    title: "Project coordination",
    description:
      "Clear communication around equipment scope, documentation and confirmed technical requirements.",
    icon: Building2,
  },
] as const;
