"use client";

import AuthGate from "@/components/layout/AuthGate";
import EmptyState from "@/components/ui/EmptyState";
import ProductGrid from "@/components/products/ProductGrid";
import { useWishlist } from "@/context/WishlistContext";

function WishlistContent() {
  const { products, loading } = useWishlist();

  if (loading) return <p className="text-sm text-slate-500">Loading your wishlist...</p>;

  if (products.length === 0) {
    return (
      <EmptyState
        title="Your wishlist is empty"
        message="Tap the heart on any product to save it here for later."
        actionLabel="Browse products"
        actionHref="/products"
      />
    );
  }

  return <ProductGrid products={products} />;
}

export default function WishlistPage() {
  return (
    <div className="container-page py-8">
      <h1 className="mb-6 text-2xl font-bold text-ink sm:text-3xl">My wishlist</h1>
      <AuthGate title="Sign in to see your wishlist" message="Saved products live in your account.">
        <WishlistContent />
      </AuthGate>
    </div>
  );
}
