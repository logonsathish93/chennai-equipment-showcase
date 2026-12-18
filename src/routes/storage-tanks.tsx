import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/storage-tanks")({
  beforeLoad: () => {
    throw redirect({ to: "/products/$slug", params: { slug: "storage-tanks" }, statusCode: 301 });
  },
});
