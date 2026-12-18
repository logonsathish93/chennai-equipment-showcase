import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/agitators")({
  beforeLoad: () => {
    throw redirect({
      to: "/products/$slug",
      params: { slug: "industrial-agitators" },
      statusCode: 301,
    });
  },
});
