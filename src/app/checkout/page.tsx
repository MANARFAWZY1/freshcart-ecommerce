"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import AuthGate from "@/components/layout/AuthGate";
import EmptyState from "@/components/ui/EmptyState";
import { Spinner } from "@/components/ui/Loader";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/context/ToastContext";
import {
  addAddress,
  createCashOrder,
  createCheckoutSession,
  getAddresses,
  getErrorMessage,
} from "@/services/api";
import type { Address } from "@/types";
import { formatPrice, productImage } from "@/utils";

const schema = z.object({
  details: z.string().min(8, "Enter the full street address"),
  phone: z.string().regex(/^01[0-9]{9}$/, "Enter a valid Egyptian mobile number (11 digits)"),
  city: z.string().min(2, "City is required"),
  postalCode: z.string().optional(),
});

type CheckoutValues = z.infer<typeof schema>;

function CheckoutContent() {
  const router = useRouter();
  const { items, cartId, total, refresh, loading } = useCart();
  const { toast } = useToast();
  const [payment, setPayment] = useState<"cash" | "card">("cash");
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [saveAddress, setSaveAddress] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<CheckoutValues>({ resolver: zodResolver(schema) });

  useEffect(() => {
    getAddresses()
      .then(setAddresses)
      .catch(() => setAddresses([]));
  }, []);

  const useSavedAddress = (address: Address) => {
    setValue("details", address.details);
    setValue("phone", address.phone);
    setValue("city", address.city);
    setValue("postalCode", address.postalCode ?? "");
  };

  const onSubmit = async (values: CheckoutValues) => {
    if (!cartId || items.length === 0) {
      toast("Your cart is empty.", "error");
      return;
    }
    setSubmitting(true);
    try {
      if (saveAddress) {
        try {
          const updated = await addAddress({
            name: values.city || "Home",
            details: values.details,
            phone: values.phone,
            city: values.city,
            postalCode: values.postalCode,
          });
          setAddresses(updated);
        } catch {
          toast("Order will continue, but the address could not be saved.", "info");
        }
      }

      if (payment === "cash") {
        await createCashOrder(cartId, values);
        await refresh();
        toast("Order placed. You will pay cash on delivery.");
        router.push("/orders");
      } else {
        const session = await createCheckoutSession(cartId, values);
        if (session.session?.url) {
          window.location.href = session.session.url;
          return;
        }
        toast("Could not start the online payment.", "error");
      }
    } catch (error) {
      toast(getErrorMessage(error, "Could not place your order."), "error");
    } finally {
      setSubmitting(false);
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
      <EmptyState
        title="Nothing to check out"
        message="Add products to your cart first."
        actionLabel="Browse products"
        actionHref="/products"
      />
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div className="space-y-5">
        <section className="rounded-2xl border border-gray-200 bg-white p-5">
          <h2 className="text-lg font-semibold text-ink">Shipping address</h2>
          {addresses.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {addresses.map((address) => (
                <button
                  key={address._id}
                  type="button"
                  onClick={() => useSavedAddress(address)}
                  className="rounded-lg border border-gray-200 px-3 py-2 text-left text-xs text-gray-600 hover:border-brand-400"
                >
                  <span className="block font-semibold text-ink">{address.name}</span>
                  {address.details}, {address.city}
                </button>
              ))}
            </div>
          )}
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="details" className="field-label">
                Street address
              </label>
              <input id="details" className="field-input" placeholder="Building, street, area" {...register("details")} />
              {errors.details && <p className="field-error">{errors.details.message}</p>}
            </div>
            <div>
              <label htmlFor="city" className="field-label">
                City
              </label>
              <input id="city" className="field-input" placeholder="Cairo" {...register("city")} />
              {errors.city && <p className="field-error">{errors.city.message}</p>}
            </div>
            <div>
              <label htmlFor="phone" className="field-label">
                Mobile number
              </label>
              <input id="phone" className="field-input" placeholder="01012345678" {...register("phone")} />
              {errors.phone && <p className="field-error">{errors.phone.message}</p>}
            </div>
            <div>
              <label htmlFor="postalCode" className="field-label">
                Postal code (optional)
              </label>
              <input id="postalCode" className="field-input" placeholder="11511" {...register("postalCode")} />
            </div>
          </div>
          <label className="mt-3 flex items-center gap-2 text-sm text-gray-600">
            <input type="checkbox" checked={saveAddress} onChange={(event) => setSaveAddress(event.target.checked)} />
            Save this address to my account
          </label>
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white p-5">
          <h2 className="text-lg font-semibold text-ink">Payment method</h2>
          <div className="mt-3 space-y-3">
            <label className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 ${payment === "cash" ? "border-brand-500 bg-brand-50/50" : "border-gray-200"}`}>
              <input type="radio" name="payment" checked={payment === "cash"} onChange={() => setPayment("cash")} className="mt-1" />
              <span>
                <span className="block text-sm font-semibold text-ink">Cash on delivery</span>
                <span className="block text-xs text-gray-500">Pay the courier when your order arrives.</span>
              </span>
            </label>
            <label className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 ${payment === "card" ? "border-brand-500 bg-brand-50/50" : "border-gray-200"}`}>
              <input type="radio" name="payment" checked={payment === "card"} onChange={() => setPayment("card")} className="mt-1" />
              <span>
                <span className="block text-sm font-semibold text-ink">Pay online by card</span>
                <span className="block text-xs text-gray-500">Secure Stripe checkout. You are redirected to Stripe to pay.</span>
              </span>
            </label>
          </div>
        </section>
      </div>

      <aside className="h-fit rounded-2xl border border-gray-200 bg-white p-5">
        <h2 className="text-lg font-semibold text-ink">Your order</h2>
        <ul className="mt-3 space-y-3">
          {items.map(({ product, count, price }) => (
            <li key={product._id} className="flex items-center gap-3">
              <div className="h-12 w-12 overflow-hidden rounded-lg bg-gray-50">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={productImage(product)} alt={product.title} className="h-full w-full object-cover" />
              </div>
              <div className="flex-1">
                <p className="line-clamp-1 text-xs font-medium text-ink">{product.title}</p>
                <p className="text-xs text-gray-500">
                  {count} x {formatPrice(price)}
                </p>
              </div>
              <p className="text-xs font-semibold text-ink">{formatPrice(price * count)}</p>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex justify-between border-t border-gray-100 pt-3 text-base font-bold text-ink">
          <span>Total</span>
          <span>{formatPrice(total)}</span>
        </div>
        <button type="submit" disabled={submitting} className="btn-primary mt-4 w-full">
          {submitting ? <Spinner className="h-4 w-4 border-white" /> : payment === "cash" ? "Place order" : "Pay online"}
        </button>
        <Link href="/cart" className="mt-3 block text-center text-sm font-medium text-brand-700 hover:underline">
          Back to cart
        </Link>
      </aside>
    </form>
  );
}

export default function CheckoutPage() {
  return (
    <div className="container-page py-8">
      <h1 className="mb-6 text-2xl font-bold text-ink sm:text-3xl">Checkout</h1>
      <AuthGate title="Sign in to check out" message="Your cart and orders are linked to your account.">
        <CheckoutContent />
      </AuthGate>
    </div>
  );
}
