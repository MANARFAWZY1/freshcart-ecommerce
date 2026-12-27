"use client";

import { useEffect, useState } from "react";
import CategoryRow from "@/components/home/CategoryRow";
import FeaturedProducts from "@/components/home/FeaturedProducts";
import FeatureStrip from "@/components/home/FeatureStrip";
import Hero from "@/components/home/Hero";
import NewsletterPanel from "@/components/home/NewsletterPanel";
import PromoPair from "@/components/home/PromoPair";
import { getCategories, getProducts } from "@/services/api";
import type { Category, Product } from "@/types";

export default function HomePage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [featured, setFeatured] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([getCategories({ limit: 10 }), getProducts({ limit: 40 })])
      .then(([categoryRes, featuredRes]) => {
        if (!active) return;
        setCategories(categoryRes.data ?? []);
        setFeatured(featuredRes.data ?? []);
      })
      .catch(() => undefined)
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <Hero />
      <FeatureStrip />
      <CategoryRow categories={categories} />
      <PromoPair />
      <FeaturedProducts products={featured} loading={loading} />
      <NewsletterPanel />
    </div>
  );
}
