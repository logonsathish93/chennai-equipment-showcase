import { queryOptions } from "@tanstack/react-query";
import { notFound } from "@tanstack/react-router";
import { getPublicProduct, getPublicProducts, getPublicProjects } from "./public-content.functions";

export function productsQueryOptions() {
  return queryOptions({
    queryKey: ["public-products"],
    queryFn: () => getPublicProducts(),
    staleTime: 60_000,
  });
}

export function productQueryOptions(slug: string) {
  return queryOptions({
    queryKey: ["public-product", slug],
    queryFn: async () => {
      const product = await getPublicProduct({ data: { slug } });
      if (!product) throw notFound();
      return product;
    },
    staleTime: 60_000,
  });
}

export function projectsQueryOptions() {
  return queryOptions({
    queryKey: ["public-projects"],
    queryFn: () => getPublicProjects(),
    staleTime: 60_000,
  });
}
