import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/our-products")({
  beforeLoad: () => {
    throw redirect({ to: "/products", statusCode: 301 });
  },
});
