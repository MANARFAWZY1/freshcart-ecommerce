"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import EmptyState from "@/components/ui/EmptyState";
import { ProductGridSkeleton } from "@/components/ui/Loader";
import { SearchIcon, TagsIcon } from "@/components/ui/icons";
import { getBrands } from "@/services/api";
import type { Brand } from "@/types";

export default function BrandsPage() {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [total, setTotal] = useState(0);

  useEffect(() => {
    getBrands({ limit: 50 })
      .then((response) => {
        setBrands(response.data ?? []);
        setTotal(response.results ?? response.data?.length ?? 0);
      })
      .catch(() => undefined)
      .finally(() => setLoading(false));
  }, []);

  const filtered = brands.filter((brand) => brand.name.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div>
      <section className="bg-gradient-to-r from-purple-600 to-purple-500">
        <div className="container-page py-8">
          <nav className="flex items-center gap-2 text-sm text-white/80" aria-label="Breadcrumb">
            <Link href="/" className="transition hover:text-white">Home</Link>
            <span>/</span>
            <span className="text-white">Brands</span>
          </nav>
          <div className="mt-5 flex items-center gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white/20 text-white">
              <TagsIcon width={28} height={28} />
            </span>
            <div>
              <h1 className="text-3xl font-bold text-white">Top Brands</h1>
              <p className="mt-1 text-sm text-white/85">Shop from your favorite brands</p>
            </div>
          </div>
        </div>
      </section>

      <div className="container-page py-8">
        <div className="mb-5 flex justify-end">
          <div className="relative w-full sm:w-72">
            <SearchIcon width={17} height={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Find a brand"
              aria-label="Find a brand"
              className="w-full rounded-full border border-gray-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-brand-500"
            />
          </div>
        </div>

        {loading ? (
          <ProductGridSkeleton items={12} />
        ) : filtered.length === 0 ? (
          <EmptyState title="No brands found" message="Try another brand name." actionLabel="Show all brands" actionHref="/brands" />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {filtered.map((brand) => (
              <Link
                key={brand._id}
                href={`/brands/${brand._id}`}
                className="group rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-purple-200 hover:shadow-md sm:p-5"
              >
                <div className="mb-3 flex aspect-square items-center justify-center overflow-hidden rounded-xl bg-gray-50 p-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={brand.image} alt={brand.name} className="h-full w-full object-contain" />
                </div>
                <h3 className="truncate text-center text-sm font-semibold text-gray-900 transition group-hover:text-purple-600">{brand.name}</h3>
                <p className="mt-1 text-center text-[11px] font-medium text-purple-600 opacity-0 transition group-hover:opacity-100">
                  View Products <span aria-hidden>&rarr;</span>
                </p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
