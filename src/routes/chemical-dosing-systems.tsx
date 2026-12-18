import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/chemical-dosing-systems")({
  beforeLoad: () => {
    throw redirect({
      to: "/products/$slug",
      params: { slug: "chemical-dosing-systems" },
      statusCode: 301,
    });
  },
});
