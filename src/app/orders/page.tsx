"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import AuthGate from "@/components/layout/AuthGate";
import EmptyState from "@/components/ui/EmptyState";
import { Spinner } from "@/components/ui/Loader";
import { useAuth } from "@/context/AuthContext";
import { getErrorMessage, getProduct, getUserOrders } from "@/services/api";
import type { Order, Product } from "@/types";
import { formatDate, formatPrice } from "@/utils";

interface ResolvedOrder extends Order {
  lines: { title: string; image: string; count: number; price: number; id: string }[];
}

function OrdersContent() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<ResolvedOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user?._id) return;
    let active = true;
    setLoading(true);
    getUserOrders(user._id)
      .then(async (list) => {
        const cache = new Map<string, Product>();
        const resolved = await Promise.all(
          (list ?? []).map(async (order) => {
            const lines = await Promise.all(
              (order.cartItems ?? []).map(async (item) => {
                const productId = typeof item.product === "string" ? item.product : item.product?._id;
                if (!productId) return { title: "Product", image: "", count: item.count, price: item.price, id: "" };
                if (typeof item.product !== "string") {
                  return {
                    title: item.product.title,
                    image: item.product.imageCover,
                    count: item.count,
                    price: item.price,
                    id: item.product._id,
                  };
                }
                if (!cache.has(productId)) {
                  try {
                    cache.set(productId, await getProduct(productId));
                  } catch {
                    // product may have been removed from the catalog
                  }
                }
                const product = cache.get(productId);
                return {
                  title: product?.title ?? "Product",
                  image: product?.imageCover ?? "",
                  count: item.count,
                  price: item.price,
                  id: productId,
                };
              }),
            );
            return { ...order, lines };
          }),
        );
        if (active) setOrders(resolved.reverse());
      })
      .catch((err) => active && setError(getErrorMessage(err, "Could not load your orders.")))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [user?._id]);

  if (loading) {
    return (
      <div className="flex min-h-[200px] items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (error) return <EmptyState title="Something went wrong" message={error} actionLabel="Try again" actionHref="/orders" />;

  if (orders.length === 0) {
    return (
      <EmptyState
        title="No orders yet"
        message="When you place an order it will show up here with its status."
        actionLabel="Start shopping"
        actionHref="/products"
      />
    );
  }

  return (
    <div className="space-y-4">
      {orders.map((order) => (
        <article key={order._id} className="rounded-2xl border border-gray-200 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-3">
            <div>
              <p className="text-sm font-semibold text-ink">Order #{order.id ?? order._id.slice(-6)}</p>
              <p className="text-xs text-gray-500">Placed on {formatDate(order.createdAt)}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-full bg-gray-100 px-2.5 py-1 font-medium text-gray-600">
                {order.paymentMethodType === "cash" ? "Cash on delivery" : "Paid online"}
              </span>
              <span
                className={`rounded-full px-2.5 py-1 font-medium ${
                  order.isPaid ? "bg-brand-50 text-brand-700" : "bg-amber-50 text-amber-700"
                }`}
              >
                {order.isPaid ? "Paid" : "Not paid"}
              </span>
              <span
                className={`rounded-full px-2.5 py-1 font-medium ${
                  order.isDelivered ? "bg-brand-50 text-brand-700" : "bg-gray-100 text-gray-600"
                }`}
              >
                {order.isDelivered ? "Delivered" : "Being prepared"}
              </span>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {order.lines.map((line, index) => (
              <div key={`${order._id}-${index}`} className="flex items-center gap-3">
                <div className="h-14 w-14 overflow-hidden rounded-lg bg-gray-50">
                  {line.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={line.image} alt={line.title} className="h-full w-full object-cover" />
                  )}
                </div>
                <div className="flex-1">
                  {line.id ? (
                    <Link href={`/products/${line.id}`} className="line-clamp-1 text-sm font-medium text-ink hover:text-brand-700">
                      {line.title}
                    </Link>
                  ) : (
                    <p className="text-sm font-medium text-ink">{line.title}</p>
                  )}
                  <p className="text-xs text-gray-500">
                    {line.count} x {formatPrice(line.price)}
                  </p>
                </div>
                <p className="text-sm font-semibold text-ink">{formatPrice(line.count * line.price)}</p>
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-t border-gray-100 pt-3">
            <p className="text-xs text-gray-500">
              Deliver to: {order.shippingAddress?.details}, {order.shippingAddress?.city}
            </p>
            <p className="text-base font-bold text-ink">Total {formatPrice(order.totalOrderPrice)}</p>
          </div>
        </article>
      ))}
    </div>
  );
}

export default function OrdersPage() {
  return (
    <div className="container-page py-8">
      <h1 className="mb-6 text-2xl font-bold text-ink sm:text-3xl">My orders</h1>
      <AuthGate title="Sign in to see your orders" message="Your order history is linked to your account.">
        <OrdersContent />
      </AuthGate>
    </div>
  );
}
