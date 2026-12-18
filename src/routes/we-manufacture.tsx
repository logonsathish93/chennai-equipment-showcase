import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/we-manufacture")({
  beforeLoad: () => {
    throw redirect({ to: "/manufacturing", statusCode: 301 });
  },
});
