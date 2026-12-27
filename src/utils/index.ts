import type { Product } from "@/types";

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

const priceFormatter = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

export function formatPrice(value: number) {
  return `${priceFormatter.format(Math.round(value))} EGP`;
}

export function discountPercent(product: Product) {
  const sale = product.priceAfterDiscount;
  if (typeof sale !== "number" || sale <= 0 || sale >= product.price) return 0;
  return Math.round(((product.price - sale) / product.price) * 100);
}

export function finalPrice(product: Product) {
  const sale = product.priceAfterDiscount;
  if (typeof sale === "number" && sale > 0 && sale < product.price) return sale;
  return product.price;
}

export function productImage(product: Product) {
  return product.imageCover || product.images?.[0] || "";
}

export function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function clampRating(value: number) {
  if (Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(5, value));
}

export function buildQuery(params: Record<string, string | number | undefined | null>) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && `${value}`.length > 0) {
      search.set(key, String(value));
    }
  });
  const query = search.toString();
  return query ? `?${query}` : "";
}
