"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import EmptyState from "@/components/ui/EmptyState";
import { ProductGridSkeleton } from "@/components/ui/Loader";
import Pagination from "@/components/ui/Pagination";
import ProductGrid from "@/components/products/ProductGrid";
import { ChevronRightIcon } from "@/components/ui/icons";
import { getCategory, getCategorySubcategories, getProducts } from "@/services/api";
import type { Category, Product, Subcategory } from "@/types";

export default function CategoryDetailsPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const [category, setCategory] = useState<Category | null>(null);
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    getCategory(id).then(setCategory).catch(() => setCategory(null));
    getCategorySubcategories(id)
      .then((response) => setSubcategories(response.data ?? []))
      .catch(() => setSubcategories([]));
  }, [id]);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    getProducts({ category: id, page, limit: 12 })
      .then((response) => {
        if (!active) return;
        setProducts(response.data ?? []);
        setTotalPages(response.metadata?.numberOfPages ?? 1);
      })
      .catch(() => active && setProducts([]))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [id, page]);

  return (
    <div className="container-page py-8">
      <nav className="mb-5 flex items-center gap-1 text-xs text-slate-500" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-brand-700">Home</Link>
        <ChevronRightIcon width={12} height={12} />
        <Link href="/categories" className="hover:text-brand-700">Categories</Link>
        <ChevronRightIcon width={12} height={12} />
        <span className="text-slate-700">{category?.name ?? "Category"}</span>
      </nav>

      <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center">
        {category?.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={category.image} alt={category.name} className="h-20 w-20 rounded-xl object-cover" />
        )}
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-ink">{category?.name ?? "Category"}</h1>
          <p className="text-sm text-slate-500">Browse every product in this category</p>
          {subcategories.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {subcategories.map((sub) => (
                <span key={sub._id} className="rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700">
                  {sub.name}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {loading ? (
        <ProductGridSkeleton items={9} />
      ) : products.length === 0 ? (
        <EmptyState title="No products in this category" message="Check back later or browse another category." actionLabel="All products" actionHref="/products" />
      ) : (
        <>
          <ProductGrid products={products} />
          <Pagination page={page} totalPages={totalPages} onChange={setPage} />
        </>
      )}
    </div>
  );
}
