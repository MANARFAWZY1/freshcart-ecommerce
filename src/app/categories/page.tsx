"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ProductGridSkeleton } from "@/components/ui/Loader";
import { LayersIcon } from "@/components/ui/icons";
import { getCategories, getSubcategories } from "@/services/api";
import type { Category, Subcategory } from "@/types";

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
  const [subcategoryTotal, setSubcategoryTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getCategories({ limit: 50 }), getSubcategories({ limit: 50 })])
      .then(([categoryRes, subRes]) => {
        setCategories(categoryRes.data ?? []);
        setSubcategories(subRes.data ?? []);
        setSubcategoryTotal(subRes.results ?? subRes.data?.length ?? 0);
      })
      .catch(() => undefined)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <section className="bg-brand-600">
        <div className="container-page py-8">
          <nav className="flex items-center gap-2 text-sm text-white/80" aria-label="Breadcrumb">
            <Link href="/" className="transition hover:text-white">Home</Link>
            <span>/</span>
            <span className="text-white">Categories</span>
          </nav>
          <div className="mt-5 flex items-center gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white/20 text-white">
              <LayersIcon width={28} height={28} />
            </span>
            <div>
              <h1 className="text-3xl font-bold text-white">All Categories</h1>
              <p className="mt-1 text-sm text-white/85">Browse our wide range of product categories</p>
            </div>
          </div>
        </div>
      </section>

      <div className="container-page py-8">
        {loading ? (
          <ProductGridSkeleton items={10} />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {categories.map((category) => (
              <Link
                key={category._id}
                href={`/categories/${category._id}`}
                className="group rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-6"
              >
                <div className="mb-4 aspect-square overflow-hidden rounded-xl bg-gray-50">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={category.image}
                    alt={category.name}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                </div>
                <h3 className="text-center text-base font-bold text-gray-900 transition group-hover:text-brand-600">{category.name}</h3>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
