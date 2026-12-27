"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import AuthGate from "@/components/layout/AuthGate";
import EmptyState from "@/components/ui/EmptyState";
import { Spinner } from "@/components/ui/Loader";
import { BoxIcon, MinusIcon, PlusIcon, TrashIcon } from "@/components/ui/icons";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/context/ToastContext";
import { getErrorMessage } from "@/services/api";
import { formatPrice, productImage } from "@/utils";

function CartContent() {
  const router = useRouter();
  const { items, total, loading, update, remove, clear } = useCart();
  const { toast } = useToast();

  const changeQuantity = async (productId: string, count: number) => {
    if (count < 1) return;
    try {
      await update(productId, count);
    } catch (error) {
      toast(getErrorMessage(error, "Could not update the quantity."), "error");
    }
  };

  const removeItem = async (productId: string) => {
    try {
      await remove(productId);
      toast("Item removed from your cart.", "info");
    } catch (error) {
      toast(getErrorMessage(error, "Could not remove the item."), "error");
    }
  };

  const clearAll = async () => {
    try {
      await clear();
      toast("Your cart is now empty.", "info");
    } catch (error) {
      toast(getErrorMessage(error, "Could not clear the cart."), "error");
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[200px] items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl bg-white px-6 py-20 text-center">
        <span className="flex h-24 w-24 items-center justify-center rounded-full bg-gray-100 text-gray-400">
          <BoxIcon width={40} height={40} />
        </span>
        <h2 className="mt-6 text-xl font-semibold text-ink">Your cart is empty</h2>
        <p className="mt-2 max-w-sm text-sm text-gray-500">
          Looks like you haven&apos;t added anything to your cart yet. Start exploring our products!
        </p>
        <Link href="/products" className="btn-primary mt-6 px-6">
          Start Shopping <span aria-hidden>&rarr;</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div className="space-y-3">
        {items.map(({ product, count, price }) => (
          <article key={product._id} className="flex gap-4 rounded-2xl border border-gray-200 bg-white p-3">
            <Link href={`/products/${product._id}`} className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-gray-50">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={productImage(product)} alt={product.title} className="h-full w-full object-cover" />
            </Link>
            <div className="flex flex-1 flex-col">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <Link href={`/products/${product._id}`} className="line-clamp-2 text-sm font-semibold text-ink hover:text-brand-700">
                    {product.title}
                  </Link>
                  <p className="mt-1 text-xs text-gray-500">{product.brand?.name}</p>
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(product._id)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600"
                  aria-label={`Remove ${product.title}`}
                >
                  <TrashIcon width={17} height={17} />
                </button>
              </div>
              <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
                <div className="flex items-center rounded-lg border border-gray-200">
                  <button
                    type="button"
                    onClick={() => changeQuantity(product._id, count - 1)}
                    disabled={count <= 1}
                    className="flex h-8 w-8 items-center justify-center text-gray-600 disabled:opacity-40"
                    aria-label="Decrease quantity"
                  >
                    <MinusIcon width={14} height={14} />
                  </button>
                  <span className="w-8 text-center text-sm font-semibold">{count}</span>
                  <button
                    type="button"
                    onClick={() => changeQuantity(product._id, count + 1)}
                    className="flex h-8 w-8 items-center justify-center text-gray-600"
                    aria-label="Increase quantity"
                  >
                    <PlusIcon width={14} height={14} />
                  </button>
                </div>
                <p className="text-sm font-bold text-ink">{formatPrice(price * count)}</p>
              </div>
            </div>
          </article>
        ))}
        <button type="button" onClick={clearAll} className="text-sm font-medium text-red-600 hover:underline">
          Clear cart
        </button>
      </div>

      <aside className="h-fit rounded-2xl border border-gray-200 bg-white p-5">
        <h2 className="text-lg font-semibold text-ink">Order summary</h2>
        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between text-gray-600">
            <dt>Subtotal</dt>
            <dd>{formatPrice(total)}</dd>
          </div>
          <div className="flex justify-between text-gray-600">
            <dt>Shipping</dt>
            <dd className="text-brand-700">Free</dd>
          </div>
          <div className="flex justify-between border-t border-gray-100 pt-2 text-base font-bold text-ink">
            <dt>Total</dt>
            <dd>{formatPrice(total)}</dd>
          </div>
        </dl>
        <button type="button" onClick={() => router.push("/checkout")} className="btn-primary mt-5 w-full">
          Proceed to checkout
        </button>
        <Link href="/products" className="mt-3 block text-center text-sm font-medium text-brand-700 hover:underline">
          Continue shopping
        </Link>
      </aside>
    </div>
  );
}

export default function CartPage() {
  return (
    <div className="container-page py-8">
      <h1 className="mb-6 text-2xl font-bold text-ink sm:text-3xl">Shopping cart</h1>
      <AuthGate title="Sign in to see your cart" message="Your cart is saved to your account, so sign in to view and update it.">
        <CartContent />
      </AuthGate>
    </div>
  );
}
