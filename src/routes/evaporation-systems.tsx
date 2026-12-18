import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/evaporation-systems")({
  beforeLoad: () => {
    throw redirect({
      to: "/products/$slug",
      params: { slug: "evaporation-systems" },
      statusCode: 301,
    });
  },
});
