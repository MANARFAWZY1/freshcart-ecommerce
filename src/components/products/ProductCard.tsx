"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/context/ToastContext";
import { useWishlist } from "@/context/WishlistContext";
import { getErrorMessage } from "@/services/api";
import { COMPARE_KEY } from "@/utils/compare";
import { discountPercent, finalPrice, formatPrice, productImage } from "@/utils";
import type { Product } from "@/types";
import Rating from "@/components/ui/Rating";
import { CompareIcon, EyeIcon, HeartIcon, PlusIcon } from "@/components/ui/icons";

export default function ProductCard({
  product,
  onCompare,
  onQuickView,
  inCompare = false,
}: {
  product: Product;
  onCompare?: (product: Product) => void;
  onQuickView?: (product: Product) => void;
  inCompare?: boolean;
}) {
  const router = useRouter();
  const { user } = useAuth();
  const { add } = useCart();
  const { has, toggle } = useWishlist();
  const { toast } = useToast();
  const discount = discountPercent(product);
  const saved = has(product._id);

  const requireLogin = () => {
    toast("Sign in to use your cart and wishlist.", "info");
    router.push(`/login?redirect=${encodeURIComponent(`/products/${product._id}`)}`);
  };

  const handleAdd = async () => {
    if (!user) {
      requireLogin();
      return;
    }
    try {
      await add(product._id);
      toast("Added to your cart.");
    } catch (error) {
      toast(getErrorMessage(error, "Could not add this product."), "error");
    }
  };

  const handleWishlist = async () => {
    if (!user) {
      requireLogin();
      return;
    }
    try {
      const added = await toggle(product._id);
      toast(added ? "Saved to your wishlist." : "Removed from your wishlist.", "info");
    } catch (error) {
      toast(getErrorMessage(error, "Could not update your wishlist."), "error");
    }
  };

  // Outside the products page there is no compare tray, so the button writes to
  // the same saved list the products page reads when it opens.
  const handleCompare = () => {
    if (onCompare) {
      onCompare(product);
      return;
    }
    try {
      const raw = window.localStorage.getItem(COMPARE_KEY);
      const list = raw ? (JSON.parse(raw) as Product[]) : [];
      const exists = list.some((item) => item._id === product._id);
      const next = exists
        ? list.filter((item) => item._id !== product._id)
        : [...list, product].slice(0, 4);
      window.localStorage.setItem(COMPARE_KEY, JSON.stringify(next));
      toast(
        exists ? "Removed from compare." : "Saved to compare. Open All Products to see the list.",
        "info",
      );
    } catch {
      toast("Could not update your compare list.", "error");
    }
  };

  const iconButton =
    "flex h-8 w-8 items-center justify-center rounded-full bg-white text-gray-600 shadow-sm transition hover:text-brand-600";

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-lg border border-gray-200 bg-white">
      <div className="relative">
        <Link
          href={`/products/${product._id}`}
          className="block h-60 w-full bg-white"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={productImage(product)}
            alt={product.title}
            loading="lazy"
            className="h-60 w-full object-contain"
          />
        </Link>
        {discount > 0 && (
          <span className="absolute left-3 top-3 rounded bg-red-500 px-2 py-1 text-xs font-medium text-white">
            -{discount}%
          </span>
        )}
        <div className="absolute right-3 top-3 flex flex-col gap-2">
          <button
            type="button"
            onClick={handleWishlist}
            aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
            className={`${iconButton} ${saved ? "text-red-500" : ""}`}
          >
            <HeartIcon filled={saved} width={16} height={16} />
          </button>
          <button
            type="button"
            onClick={handleCompare}
            aria-label={inCompare ? "Remove from compare" : "Add to compare"}
            className={`${iconButton} ${inCompare ? "text-brand-600" : ""}`}
          >
            <CompareIcon width={16} height={16} />
          </button>
          {onQuickView ? (
            <button
              type="button"
              onClick={() => onQuickView(product)}
              aria-label="Quick view"
              className={iconButton}
            >
              <EyeIcon width={16} height={16} />
            </button>
          ) : (
            <Link
              href={`/products/${product._id}`}
              aria-label={`View ${product.title}`}
              className={iconButton}
            >
              <EyeIcon width={16} height={16} />
            </Link>
          )}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <Link
          href={`/categories/${product.category?._id}`}
          className="mb-1 text-xs text-gray-500 hover:text-brand-600"
        >
          {product.category?.name}
        </Link>
        <h3 className="mb-1 line-clamp-2 text-base font-medium leading-6 text-gray-800">
          <Link href={`/products/${product._id}`} className="hover:text-brand-700">
            {product.title}
          </Link>
        </h3>
        <div className="mb-2 flex h-6 items-center">
          <Rating value={product.ratingsAverage} count={product.ratingsQuantity} size={16} />
        </div>
        <div className="mt-auto flex items-center justify-between gap-2">
          <div className="flex items-center">
            <span className="text-lg font-bold leading-7 text-brand-600">
              {formatPrice(finalPrice(product))}
            </span>
            {discount > 0 && (
              <span className="ml-2 text-sm text-gray-500 line-through">
                {formatPrice(product.price)}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={handleAdd}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white transition hover:bg-brand-700"
            aria-label={`Add ${product.title} to cart`}
          >
            <PlusIcon width={16} height={16} />
          </button>
        </div>
      </div>
    </article>
  );
}
