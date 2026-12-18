import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/ro-systems")({
  beforeLoad: () => {
    throw redirect({ to: "/products/$slug", params: { slug: "ro-systems" }, statusCode: 301 });
  },
});
