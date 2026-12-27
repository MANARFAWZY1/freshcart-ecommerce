"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import ProductCard from "@/components/products/ProductCard";
import Pagination from "@/components/ui/Pagination";
import EmptyState from "@/components/ui/EmptyState";
import Rating from "@/components/ui/Rating";
import { ProductGridSkeleton } from "@/components/ui/Loader";
import { BoxIcon, CartIcon, CloseIcon, CompareIcon, FilterIcon } from "@/components/ui/icons";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/context/ToastContext";
import { getErrorMessage, getBrands, getCategories, getProducts } from "@/services/api";
import { COMPARE_KEY } from "@/utils/compare";
import type { Brand, Category, Product } from "@/types";
import { finalPrice, formatPrice, productImage } from "@/utils";

const PAGE_SIZE = 50;

export default function ProductsClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const { add } = useCart();
  const { toast } = useToast();

  const keyword = searchParams.get("keyword")?.trim() ?? "";
  const category = searchParams.get("category") ?? "";
  const brand = searchParams.get("brand") ?? "";
  const sort = searchParams.get("sort") ?? "";
  const min = searchParams.get("min") ?? "";
  const max = searchParams.get("max") ?? "";
  const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1);

  const [products, setProducts] = useState<Product[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [results, setResults] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [compare, setCompare] = useState<Product[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [quickView, setQuickView] = useState<Product | null>(null);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(COMPARE_KEY);
      if (stored) setCompare(JSON.parse(stored) as Product[]);
    } catch {
      setCompare([]);
    }
  }, []);

  useEffect(() => {
    Promise.all([getCategories({ limit: 50 }), getBrands({ limit: 50 })])
      .then(([categoryRes, brandRes]) => {
        setCategories(categoryRes.data ?? []);
        setBrands(brandRes.data ?? []);
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    const run = async () => {
      if (keyword) {
        // The live API's keyword filter returns no results, so search the catalog in the browser.
        const all: Product[] = [];
        let currentPage = 1;
        let pages = 1;
        do {
          const response = await getProducts({ page: currentPage, limit: 50 });
          all.push(...(response.data ?? []));
          pages = response.metadata?.numberOfPages ?? 1;
          currentPage += 1;
        } while (currentPage <= Math.min(pages, 4));

        const needle = keyword.toLowerCase();
        let matches = all.filter((product) => {
          const haystack = [product.title, product.description, product.brand?.name, product.category?.name]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();
          return haystack.includes(needle);
        });

        if (category) matches = matches.filter((product) => product.category?._id === category);
        if (brand) matches = matches.filter((product) => product.brand?._id === brand);
        if (min) matches = matches.filter((product) => finalPrice(product) >= Number(min));
        if (max) matches = matches.filter((product) => finalPrice(product) <= Number(max));

        if (sort === "-price") matches.sort((a, b) => finalPrice(b) - finalPrice(a));
        else if (sort === "price") matches.sort((a, b) => finalPrice(a) - finalPrice(b));
        else if (sort === "-ratingsAverage") matches.sort((a, b) => b.ratingsAverage - a.ratingsAverage);
        else if (sort === "-sold") matches.sort((a, b) => (b.sold ?? 0) - (a.sold ?? 0));

        const start = (page - 1) * PAGE_SIZE;
        return {
          items: matches.slice(start, start + PAGE_SIZE),
          pages: Math.max(1, Math.ceil(matches.length / PAGE_SIZE)),
          total: matches.length,
        };
      }

      // The API caps a page at 50, so walk every page and show the whole catalogue
      // in one grid, the way the reference lists all of its products with no pager.
      const all: Product[] = [];
      let currentPage = 1;
      let pages = 1;
      do {
        const response = await getProducts({
          page: currentPage,
          limit: 50,
          sort: sort || undefined,
          category: category || undefined,
          brand: brand || undefined,
          minPrice: min ? Number(min) : undefined,
          maxPrice: max ? Number(max) : undefined,
        });
        all.push(...(response.data ?? []));
        pages = response.metadata?.numberOfPages ?? 1;
        currentPage += 1;
      } while (currentPage <= Math.min(pages, 10));
      return { items: all, pages: 1, total: all.length };
    };

    run()
      .then((result) => {
        if (!active) return;
        setProducts(result.items);
        setTotalPages(result.pages);
        setResults(result.total);
      })
      .catch(() => {
        if (!active) return;
        setError("We could not load products right now. Please try again.");
        setProducts([]);
      })
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [keyword, category, brand, sort, page, min, max]);

  const goToPage = (next: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(next));
    router.push(`/products?${params.toString()}`);
  };

  const title = useMemo(() => {
    if (keyword) return `Results for "${keyword}"`;
    if (category) return categories.find((item) => item._id === category)?.name ?? "All Products";
    if (brand) return brands.find((item) => item._id === brand)?.name ?? "All Products";
    return "All Products";
  }, [keyword, category, brand, categories, brands]);

  const toggleCompare = (product: Product) => {
    setCompare((current) => {
      const exists = current.some((item) => item._id === product._id);
      const next = exists ? current.filter((item) => item._id !== product._id) : [...current, product].slice(-3);
      window.localStorage.setItem(COMPARE_KEY, JSON.stringify(next));
      return next;
    });
  };

  const addFromQuickView = async (product: Product) => {
    if (!user) {
      toast("Sign in to add products to your cart.", "info");
      router.push(`/login?redirect=${encodeURIComponent(`/products/${product._id}`)}`);
      return;
    }
    try {
      await add(product._id);
      toast("Added to your cart.");
      setQuickView(null);
    } catch (err) {
      toast(getErrorMessage(err, "Could not add this product."), "error");
    }
  };

  return (
    <div>
      <section className="bg-brand-600">
        <div className="container-page py-8">
          <nav className="flex items-center gap-2 text-sm text-white/80" aria-label="Breadcrumb">
            <Link href="/" className="transition hover:text-white">
              Home
            </Link>
            <span>/</span>
            <span className="text-white">{title}</span>
          </nav>
          <div className="mt-5 flex items-center gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white/20 text-white">
              <BoxIcon width={28} height={28} />
            </span>
            <div>
              <h1 className="text-3xl font-bold text-white">{title}</h1>
              <p className="mt-1 text-sm text-white/85">Explore our complete product collection</p>
            </div>
          </div>
        </div>
      </section>

      <div className="container-page py-8">
        {(category || brand || keyword) && (
          <div className="mb-4 flex items-center gap-2 text-sm text-gray-600">
            <FilterIcon width={14} height={14} className="text-gray-500" />
            <span>Active Filters:</span>
            <button type="button" onClick={() => router.push("/products")} className="text-brand-600 underline hover:text-brand-700">
              Clear all
            </button>
          </div>
        )}
        <p className="mb-6 text-sm text-gray-500">
          {loading ? "Loading products..." : `Showing ${results} product${results === 1 ? "" : "s"}`}
        </p>

        {loading ? (
          <ProductGridSkeleton items={10} />
        ) : error ? (
          <EmptyState title="Something went wrong" message={error} actionLabel="Reload products" actionHref="/products" />
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <span className="flex h-24 w-24 items-center justify-center rounded-full bg-gray-100 text-gray-400">
              <BoxIcon width={40} height={40} />
            </span>
            <h2 className="mt-6 text-lg font-semibold text-ink">No Products Found</h2>
            <p className="mt-2 text-sm text-gray-500">No products match your current filters.</p>
            <Link href="/products" className="btn-primary mt-6 px-6">
              View All Products
            </Link>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 md:gap-8">
              {products.map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  onCompare={toggleCompare}
                  onQuickView={setQuickView}
                  inCompare={compare.some((item) => item._id === product._id)}
                />
              ))}
            </div>
            <Pagination page={page} totalPages={totalPages} onChange={goToPage} />
          </>
        )}
      </div>

      {compare.length > 0 && (
        <div className="fixed bottom-5 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-full bg-ink px-5 py-3 text-sm text-white shadow-xl">
          <CompareIcon width={16} height={16} />
          <span>
            {compare.length} product{compare.length === 1 ? "" : "s"} to compare
          </span>
          <button type="button" onClick={() => setCompareOpen(true)} className="rounded-full bg-brand-500 px-3 py-1 text-xs font-semibold">
            Compare
          </button>
          <button
            type="button"
            onClick={() => {
              setCompare([]);
              window.localStorage.removeItem(COMPARE_KEY);
            }}
            className="text-xs text-white/70 hover:text-white"
          >
            Clear
          </button>
        </div>
      )}

      {compareOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true">
          <div className="max-h-[85vh] w-full max-w-3xl overflow-auto rounded-2xl bg-white p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-ink">Compare products</h2>
              <button type="button" onClick={() => setCompareOpen(false)} aria-label="Close compare" className="rounded-full p-1.5 text-gray-500 hover:bg-gray-100">
                <CloseIcon width={18} height={18} />
              </button>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {compare.map((product) => (
                <div key={product._id} className="rounded-xl border border-gray-200 p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={productImage(product)} alt={product.title} className="h-32 w-full rounded-lg object-cover" />
                  <p className="mt-2 line-clamp-2 text-sm font-semibold text-ink">{product.title}</p>
                  <p className="mt-1 text-sm font-bold text-brand-700">{formatPrice(finalPrice(product))}</p>
                  <div className="mt-1">
                    <Rating value={product.ratingsAverage} count={product.ratingsQuantity} size={12} />
                  </div>
                  <p className="mt-2 text-xs text-gray-500">Brand: {product.brand?.name}</p>
                  <p className="text-xs text-gray-500">Category: {product.category?.name}</p>
                  <button type="button" onClick={() => toggleCompare(product)} className="mt-2 text-xs font-medium text-red-600 hover:underline">
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {quickView && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-ink">Quick view</h2>
              <button type="button" onClick={() => setQuickView(null)} aria-label="Close quick view" className="rounded-full p-1.5 text-gray-500 hover:bg-gray-100">
                <CloseIcon width={18} height={18} />
              </button>
            </div>
            <div className="grid gap-5 sm:grid-cols-[180px_1fr]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={productImage(quickView)} alt={quickView.title} className="h-44 w-full rounded-xl object-cover" />
              <div>
                <p className="text-xs font-medium text-gray-500">{quickView.category?.name}</p>
                <h3 className="mt-1 text-lg font-semibold text-ink">{quickView.title}</h3>
                <div className="mt-2">
                  <Rating value={quickView.ratingsAverage} count={quickView.ratingsQuantity} />
                </div>
                <p className="mt-3 text-xl font-bold text-brand-700">{formatPrice(finalPrice(quickView))}</p>
                <p className="mt-2 line-clamp-3 text-sm text-gray-500">{quickView.description}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button type="button" onClick={() => addFromQuickView(quickView)} className="btn-primary">
                    <CartIcon width={16} height={16} /> Add to cart
                  </button>
                  <Link href={`/products/${quickView._id}`} className="btn-outline">
                    View full details
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
