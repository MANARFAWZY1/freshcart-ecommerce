import { Suspense } from "react";
import Loader from "@/components/ui/Loader";
import ProductsClient from "./ProductsClient";

export const metadata = { title: "All products - FreshCart" };

export default function ProductsPage() {
  return (
    <Suspense fallback={<Loader label="Loading products..." />}>
      <ProductsClient />
    </Suspense>
  );
}
