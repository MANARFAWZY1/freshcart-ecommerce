"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import EmptyState from "@/components/ui/EmptyState";
import { ProductGridSkeleton } from "@/components/ui/Loader";
import Pagination from "@/components/ui/Pagination";
import ProductGrid from "@/components/products/ProductGrid";
import { ChevronRightIcon } from "@/components/ui/icons";
import { getBrand, getProducts } from "@/services/api";
import type { Brand, Product } from "@/types";

export default function BrandDetailsPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const [brand, setBrand] = useState<Brand | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    getBrand(id)
      .then(setBrand)
      .catch(() => setBrand(null));
  }, [id]);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    getProducts({ brand: id, page, limit: 12 })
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
        <Link href="/brands" className="hover:text-brand-700">Brands</Link>
        <ChevronRightIcon width={12} height={12} />
        <span className="text-slate-700">{brand?.name ?? "Brand"}</span>
      </nav>

      <div className="mb-6 flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5">
        {brand?.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={brand.image} alt={brand.name} className="h-16 w-16 rounded-xl object-contain" />
        )}
        <div>
          <h1 className="text-2xl font-bold text-ink">{brand?.name ?? "Brand"}</h1>
          <p className="text-sm text-slate-500">All products from this brand</p>
        </div>
      </div>

      {loading ? (
        <ProductGridSkeleton items={9} />
      ) : products.length === 0 ? (
        <EmptyState title="No products yet" message="This brand has no products in the store right now." actionLabel="Browse all products" actionHref="/products" />
      ) : (
        <>
          <ProductGrid products={products} />
          <Pagination page={page} totalPages={totalPages} onChange={setPage} />
        </>
      )}
    </div>
  );
}
