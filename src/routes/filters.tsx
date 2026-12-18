import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/filters")({
  beforeLoad: () => {
    throw redirect({
      to: "/products/$slug",
      params: { slug: "industrial-filters" },
      statusCode: 301,
    });
  },
});
