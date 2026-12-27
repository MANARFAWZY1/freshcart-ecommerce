import ProductGrid from "@/components/products/ProductGrid";
import SectionHeading from "@/components/ui/SectionHeading";
import { ProductGridSkeleton } from "@/components/ui/Loader";
import type { Product } from "@/types";

export default function FeaturedProducts({ products, loading }: { products: Product[]; loading: boolean }) {
  return (
    <section className="container-page py-10">
      <SectionHeading title="Featured" accent="Products" />
      {loading ? <ProductGridSkeleton items={10} /> : <ProductGrid products={products} />}
    </section>
  );
}
