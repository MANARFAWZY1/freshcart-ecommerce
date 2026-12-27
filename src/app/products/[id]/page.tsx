"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import EmptyState from "@/components/ui/EmptyState";
import Loader, { Spinner } from "@/components/ui/Loader";
import ProductGrid from "@/components/products/ProductGrid";
import Rating from "@/components/ui/Rating";
import SectionHeading from "@/components/ui/SectionHeading";
import {
  CartIcon,
  CheckIcon,
  ChevronRightIcon,
  HeartIcon,
  MinusIcon,
  PlusIcon,
  RefreshIcon,
  ShareIcon,
  ShieldIcon,
  StarIcon,
  TruckIcon,
  ZapIcon,
} from "@/components/ui/icons";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/context/ToastContext";
import { useWishlist } from "@/context/WishlistContext";
import { addProductReview, getErrorMessage, getProduct, getProductReviews, getProducts } from "@/services/api";
import type { Product, Review } from "@/types";
import { discountPercent, finalPrice, formatDate, formatPrice, productImage } from "@/utils";

const tabs = [
  { id: "details", label: "Product Details", icon: CheckIcon },
  { id: "reviews", label: "Reviews", icon: StarIcon },
  { id: "shipping", label: "Shipping & Returns", icon: TruckIcon },
] as const;

type TabId = (typeof tabs)[number]["id"];

export default function ProductDetailsPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const router = useRouter();
  const { user } = useAuth();
  const { add } = useCart();
  const { has, toggle } = useWishlist();
  const { toast } = useToast();

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewCount, setReviewCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [activeImage, setActiveImage] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [tab, setTab] = useState<TabId>("details");
  const [reviewText, setReviewText] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewSaving, setReviewSaving] = useState(false);

  const loadReviews = async (productId: string) => {
    try {
      const response = await getProductReviews(productId, { page: 1, limit: 8 });
      setReviews(response.data ?? []);
      setReviewCount(response.results ?? response.data?.length ?? 0);
    } catch {
      setReviews([]);
    }
  };

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    setNotFound(false);
    getProduct(id)
      .then((data) => {
        if (!active) return;
        setProduct(data);
        setActiveImage(productImage(data));
        setQuantity(1);
        return getProducts({ category: data.category?._id, limit: 5 }).then((response) => {
          if (!active) return;
          setRelated((response.data ?? []).filter((item) => item._id !== data._id).slice(0, 4));
        });
      })
      .then(() => loadReviews(id))
      .catch(() => active && setNotFound(true))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) return <Loader label="Loading product..." />;
  if (notFound || !product)
    return (
      <div className="container-page py-12">
        <EmptyState title="Product not found" message="This product may have been removed." actionLabel="Back to shop" actionHref="/products" />
      </div>
    );

  const discount = discountPercent(product);
  const saved = has(product._id);
  const gallery = [product.imageCover, ...(product.images ?? [])].filter(Boolean).slice(0, 4);
  const total = finalPrice(product) * quantity;

  const requireLogin = () => {
    toast("Sign in to continue.", "info");
    router.push(`/login?redirect=${encodeURIComponent(`/products/${product._id}`)}`);
  };

  const handleAdd = async (goToCart = false) => {
    if (!user) {
      requireLogin();
      return;
    }
    try {
      await add(product._id);
      toast("Added to your cart.");
      if (goToCart) router.push("/cart");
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

  const submitReview = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!user) {
      requireLogin();
      return;
    }
    if (reviewText.trim().length < 3) {
      toast("Write a few words about the product first.", "error");
      return;
    }
    setReviewSaving(true);
    try {
      await addProductReview({ review: reviewText.trim(), rating: reviewRating, product: product._id });
      setReviewText("");
      setReviewRating(5);
      await loadReviews(product._id);
      toast("Thanks for your review.");
    } catch (error) {
      toast(getErrorMessage(error, "Could not save your review."), "error");
    } finally {
      setReviewSaving(false);
    }
  };

  return (
    <div className="bg-[#f7faf8]">
      <div className="border-b border-gray-200 bg-white">
        <nav className="container-page flex flex-wrap items-center gap-1 py-3 text-xs text-gray-500" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-brand-600">Home</Link>
          <ChevronRightIcon width={12} height={12} />
          <Link href={`/categories/${product.category?._id}`} className="hover:text-brand-600">{product.category?.name}</Link>
          {product.subcategory?.[0] && (
            <>
              <ChevronRightIcon width={12} height={12} />
              <span>{product.subcategory[0].name}</span>
            </>
          )}
          <ChevronRightIcon width={12} height={12} />
          <span className="line-clamp-1 text-gray-700">{product.title}</span>
        </nav>
      </div>

      <div className="container-page py-6">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 lg:p-7">
          <div className="grid gap-8 lg:grid-cols-[420px_1fr]">
            <div>
              <div className="flex h-[380px] items-center justify-center overflow-hidden rounded-xl border border-gray-100 bg-white">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={activeImage || productImage(product)} alt={product.title} className="h-full w-full object-contain p-3" />
              </div>
              <div className="mt-3 grid grid-cols-4 gap-2">
                {gallery.map((image) => (
                  <button
                    key={image}
                    type="button"
                    onClick={() => setActiveImage(image)}
                    className={`overflow-hidden rounded-lg border-2 bg-white p-1 transition ${
                      activeImage === image ? "border-blue-500" : "border-gray-200 hover:border-gray-300"
                    }`}
                    aria-label="Show product image"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={image} alt="" className="h-16 w-full object-contain" />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Link href={`/categories/${product.category?._id}`} className="rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700">
                  {product.category?.name}
                </Link>
                <Link href={`/brands/${product.brand?._id}`} className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
                  {product.brand?.name}
                </Link>
              </div>

              <h1 className="mt-3 text-2xl font-bold text-ink sm:text-3xl">{product.title}</h1>
              <div className="mt-2 flex items-center gap-2">
                <Rating value={product.ratingsAverage} size={16} showValue={false} />
                <span className="text-sm text-gray-500">
                  {product.ratingsAverage.toFixed(1)} ({reviewCount || product.ratingsQuantity} reviews)
                </span>
              </div>

              <div className="mt-4 flex flex-wrap items-end gap-3">
                <p className="text-3xl font-bold text-ink">{formatPrice(finalPrice(product))}</p>
                {discount > 0 && (
                  <>
                    <p className="text-lg text-gray-400 line-through">{formatPrice(product.price)}</p>
                    <span className="rounded-full bg-red-500 px-2 py-0.5 text-xs font-semibold text-white">-{discount}%</span>
                  </>
                )}
              </div>

              <span
                className={`mt-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                  product.quantity > 0 ? "bg-brand-50 text-brand-700" : "bg-red-50 text-red-600"
                }`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${product.quantity > 0 ? "bg-brand-600" : "bg-red-500"}`} />
                {product.quantity > 0 ? "In Stock" : "Out of Stock"}
              </span>

              <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-gray-600">
                {product.description?.replace(/\s+/g, " ").trim()}
              </p>

              <div className="mt-5">
                <p className="text-sm font-medium text-gray-700">Quantity</p>
                <div className="mt-2 flex items-center gap-3">
                  <div className="flex items-center rounded-lg border border-gray-200">
                    <button
                      type="button"
                      onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                      className="flex h-10 w-10 items-center justify-center text-gray-600 hover:text-brand-600"
                      aria-label="Decrease quantity"
                    >
                      <MinusIcon width={15} height={15} />
                    </button>
                    <span className="w-10 text-center text-sm font-semibold">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => setQuantity((value) => Math.min(product.quantity || 99, value + 1))}
                      className="flex h-10 w-10 items-center justify-center text-gray-600 hover:text-brand-600"
                      aria-label="Increase quantity"
                    >
                      <PlusIcon width={15} height={15} />
                    </button>
                  </div>
                  <span className="text-xs text-gray-500">{product.quantity} available</span>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between rounded-lg bg-gray-50 px-4 py-3">
                <span className="text-sm text-gray-600">Total Price:</span>
                <span className="text-lg font-bold text-brand-600">{total.toFixed(2)} EGP</span>
              </div>

              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <button type="button" onClick={() => handleAdd(false)} disabled={product.quantity === 0} className="btn-primary h-11">
                  <CartIcon width={17} height={17} /> Add to Cart
                </button>
                <button
                  type="button"
                  onClick={() => handleAdd(true)}
                  disabled={product.quantity === 0}
                  className="flex h-11 items-center justify-center gap-2 rounded-lg bg-[#0f1b2d] text-sm font-semibold text-white transition hover:bg-[#16263c] disabled:opacity-60"
                >
                  <ZapIcon width={16} height={16} /> Buy Now
                </button>
              </div>

              <div className="mt-2 flex gap-2">
                <button type="button" onClick={handleWishlist} className="btn-outline h-11 flex-1">
                  <HeartIcon filled={saved} width={17} height={17} className={saved ? "text-red-500" : ""} /> Add to Wishlist
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (typeof navigator !== "undefined" && navigator.clipboard) {
                      navigator.clipboard.writeText(window.location.href);
                      toast("Product link copied.", "info");
                    }
                  }}
                  aria-label="Share product"
                  className="flex h-11 w-11 items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:text-brand-600"
                >
                  <ShareIcon width={17} height={17} />
                </button>
              </div>

              <div className="mt-5 grid gap-3 border-t border-gray-100 pt-4 sm:grid-cols-3">
                {[
                  { icon: TruckIcon, title: "Free Delivery", text: "Orders over 500 EGP" },
                  { icon: RefreshIcon, title: "30 Days Return", text: "Money back" },
                  { icon: ShieldIcon, title: "Secure Payment", text: "100% Protected" },
                ].map(({ icon: Icon, title, text }) => (
                  <div key={title} className="flex items-center gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-50 text-brand-600">
                      <Icon width={17} height={17} />
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-gray-800">{title}</p>
                      <p className="text-[11px] text-gray-500">{text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-gray-200 bg-white">
          <div className="flex gap-1 border-b border-gray-200 px-4">
            {tabs.map(({ id: tabId, label, icon: Icon }) => (
              <button
                key={tabId}
                type="button"
                onClick={() => setTab(tabId)}
                className={`-mb-px flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition ${
                  tab === tabId ? "border-brand-600 text-brand-600" : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                <Icon width={15} height={15} />
                {tabId === "reviews" ? `Reviews (${reviewCount || product.ratingsQuantity})` : label}
              </button>
            ))}
          </div>

          <div className="p-5">
            {tab === "details" && (
              <div>
                <h2 className="text-base font-semibold text-ink">About this Product</h2>
                <p className="mt-2 text-sm leading-relaxed text-gray-600">
                  {product.description?.replace(/\s+/g, " ").trim() || "No description provided for this product."}
                </p>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl bg-gray-50 p-4">
                    <h3 className="mb-3 text-sm font-semibold text-ink">Product Information</h3>
                    <dl className="space-y-2 text-sm">
                      {[
                        ["Category", product.category?.name ?? "-"],
                        ["Subcategory", product.subcategory?.[0]?.name ?? "-"],
                        ["Brand", product.brand?.name ?? "-"],
                        ["Items Sold", `${product.sold ?? 0}+ sold`],
                      ].map(([label, value]) => (
                        <div key={label} className="flex items-center justify-between gap-4">
                          <dt className="text-gray-500">{label}</dt>
                          <dd className="font-medium text-gray-800">{value}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                  <div className="rounded-xl bg-gray-50 p-4">
                    <h3 className="mb-3 text-sm font-semibold text-ink">Key Features</h3>
                    <ul className="space-y-2 text-sm text-gray-600">
                      {["Premium Quality Product", "100% Authentic Guarantee", "Fast & Secure Packaging", "Quality Tested"].map((item) => (
                        <li key={item} className="flex items-center gap-2">
                          <CheckIcon width={15} height={15} className="text-brand-600" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {tab === "reviews" && (
              <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
                <div className="space-y-4">
                  {reviews.length === 0 ? (
                    <p className="text-sm text-gray-500">No written reviews yet. Be the first to review this product.</p>
                  ) : (
                    reviews.map((review) => (
                      <article key={review._id} className="rounded-xl border border-gray-100 bg-gray-50/60 p-4">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">
                              {review.user?.name?.slice(0, 1).toUpperCase() ?? "U"}
                            </span>
                            <div>
                              <p className="text-sm font-semibold text-ink">{review.user?.name ?? "Customer"}</p>
                              <p className="text-xs text-gray-400">{formatDate(review.createdAt)}</p>
                            </div>
                          </div>
                          <Rating value={review.rating} size={13} showValue={false} />
                        </div>
                        <p className="mt-3 text-sm text-gray-600">{review.review}</p>
                      </article>
                    ))
                  )}
                </div>
                <form onSubmit={submitReview} className="h-fit rounded-xl border border-gray-200 p-4">
                  <h3 className="text-sm font-semibold text-ink">Write a review</h3>
                  <p className="mt-1 text-xs text-gray-500">
                    {user ? "Share what you think about this product." : "You need to sign in to write a review."}
                  </p>
                  <label htmlFor="rating" className="field-label mt-3">Rating</label>
                  <select id="rating" value={reviewRating} onChange={(event) => setReviewRating(Number(event.target.value))} className="field-input">
                    {[5, 4, 3, 2, 1].map((value) => (
                      <option key={value} value={value}>
                        {value} star{value === 1 ? "" : "s"}
                      </option>
                    ))}
                  </select>
                  <label htmlFor="review" className="field-label mt-3">Your review</label>
                  <textarea
                    id="review"
                    rows={4}
                    value={reviewText}
                    onChange={(event) => setReviewText(event.target.value)}
                    className="field-input resize-none"
                    placeholder="Great quality, arrived quickly..."
                  />
                  <button type="submit" disabled={reviewSaving} className="btn-primary mt-3 w-full">
                    {reviewSaving ? <Spinner className="h-4 w-4 border-white" /> : "Submit review"}
                  </button>
                </form>
              </div>
            )}

            {tab === "shipping" && (
              <div className="space-y-4 text-sm leading-relaxed text-gray-600">
                <div>
                  <h3 className="text-sm font-semibold text-ink">Delivery</h3>
                  <p className="mt-1">
                    Orders are delivered within 1-3 working days inside Cairo and Giza, and 2-5 days to other governorates.
                    Delivery is free on orders over 500 EGP.
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-ink">Returns</h3>
                  <p className="mt-1">
                    You can return this product within 14 days of delivery as long as it is unused and in its original
                    packaging. Refunds are issued to the original payment method.
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-ink">Payment</h3>
                  <p className="mt-1">Cash on delivery and secure online card payment are both available at checkout.</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-8">
            <SectionHeading title="You may also like" subtitle="More products from the same category" href={`/categories/${product.category?._id}`} />
            <ProductGrid products={related} />
          </section>
        )}
      </div>
    </div>
  );
}
