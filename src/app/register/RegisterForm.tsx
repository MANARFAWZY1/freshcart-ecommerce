"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Spinner } from "@/components/ui/Loader";
import { CartIcon, CheckIcon, FacebookIcon, GoogleIcon, HeadsetIcon, ShieldIcon, StarIcon, TruckIcon } from "@/components/ui/icons";
import GroceryIllustration from "@/components/auth/GroceryIllustration";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { getErrorMessage } from "@/services/api";
import { registerSchema, type RegisterValues } from "@/schemas/registerSchema";

export default function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/";
  const { register: registerUser } = useAuth();
  const { toast } = useToast();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);


  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterValues>({ resolver: zodResolver(registerSchema) });

  const onSubmit = async (values: RegisterValues) => {
    setSubmitting(true);
    setError("");
    try {
      await registerUser(values);
      toast("Your account is ready. Welcome to FreshCart!");
      router.push(redirect);
    } catch (err) {
      setError(getErrorMessage(err, "Could not create your account."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container-page py-10">
      <div className="grid items-start gap-8 lg:grid-cols-2">
        <div className="hidden lg:block">
          <h2 className="text-4xl font-bold text-ink">
            Welcome to <span className="text-brand-600">FreshCart</span>
          </h2>
          <p className="mt-3 max-w-md text-sm text-gray-600">
            Join thousands of happy customers who enjoy fresh groceries delivered right to their doorstep.
          </p>
          <ul className="mt-7 space-y-5">
            <li className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-600">
                <StarIcon width={20} height={20} />
              </span>
              <div>
                <p className="font-semibold text-ink">Premium Quality</p>
                <p className="text-sm text-gray-500">Premium quality products sourced from trusted suppliers.</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-600">
                <TruckIcon width={20} height={20} />
              </span>
              <div>
                <p className="font-semibold text-ink">Fast Delivery</p>
                <p className="text-sm text-gray-500">Same-day delivery available in most areas.</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-600">
                <ShieldIcon width={20} height={20} />
              </span>
              <div>
                <p className="font-semibold text-ink">Secure Shopping</p>
                <p className="text-sm text-gray-500">Your data and payments are completely secure.</p>
              </div>
            </li>
          </ul>
          <div className="mt-8 rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">
                SJ
              </span>
              <div>
                <p className="text-sm font-semibold text-ink">Sarah Johnson</p>
                <div className="flex gap-0.5 text-amber-400">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <StarIcon key={star} width={12} height={12} filled />
                  ))}
                </div>
              </div>
            </div>
            <p className="mt-3 text-sm italic text-gray-600">
              &ldquo;FreshCart has transformed my shopping experience. The quality of the products is outstanding, and the delivery is always on time. Highly recommend!&rdquo;
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
          <h1 className="text-center text-2xl font-bold text-ink">Create Your Account</h1>
          <p className="mt-1 text-center text-sm text-gray-500">Start your fresh journey with us today</p>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => toast("Google sign-up is not available in this project. Create an account with your email.", "info")}
              className="flex h-[42px] w-full items-center justify-center gap-2 rounded-md border border-gray-200 bg-white text-sm font-medium text-gray-700 transition hover:bg-gray-50"
            >
              <GoogleIcon width={16} height={16} /> Google
            </button>
            <button
              type="button"
              onClick={() => toast("Facebook sign-up is not available in this project. Create an account with your email.", "info")}
              className="flex h-[42px] w-full items-center justify-center gap-2 rounded-md border border-gray-200 bg-white text-sm font-medium text-gray-700 transition hover:bg-gray-50"
            >
              <FacebookIcon width={16} height={16} /> Facebook
            </button>
          </div>

          <div className="my-5 flex items-center gap-3 text-xs font-medium text-gray-400">
            <span className="h-px flex-1 bg-gray-200" />
            or
            <span className="h-px flex-1 bg-gray-200" />
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
            <div>
              <label htmlFor="name" className="field-label">Name*</label>
              <input id="name" className="field-input h-[42px] rounded-md text-sm" placeholder="Enter your full name" {...register("name")} />
              {errors.name && <p className="field-error">{errors.name.message}</p>}
            </div>
            <div>
              <label htmlFor="email" className="field-label">Email*</label>
              <input id="email" type="email" autoComplete="email" className="field-input h-[42px] rounded-md text-sm" placeholder="Enter your email" {...register("email")} />
              {errors.email && <p className="field-error">{errors.email.message}</p>}
            </div>
            <div>
              <label htmlFor="phone" className="field-label">Phone Number*</label>
              <input id="phone" className="field-input h-[42px] rounded-md text-sm" placeholder="01012345678" {...register("phone")} />
              {errors.phone && <p className="field-error">{errors.phone.message}</p>}
            </div>
            <div>
              <label htmlFor="password" className="field-label">Password*</label>
              <input id="password" type="password" autoComplete="new-password" className="field-input h-[42px] rounded-md text-sm" placeholder="At least 6 characters" {...register("password")} />
              {errors.password && <p className="field-error">{errors.password.message}</p>}
            </div>
            <div>
              <label htmlFor="rePassword" className="field-label">Confirm Password*</label>
              <input id="rePassword" type="password" autoComplete="new-password" className="field-input h-[42px] rounded-md text-sm" placeholder="Repeat your password" {...register("rePassword")} />
              {errors.rePassword && <p className="field-error">{errors.rePassword.message}</p>}
            </div>
            {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
            <button type="submit" disabled={submitting} className="btn-primary h-10 w-full rounded-lg text-sm">
              {submitting ? <Spinner className="h-4 w-4 border-white" /> : "Create My Account"}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-gray-500">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-brand-600 hover:underline">
              Sign in
            </Link>
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-4 border-t border-gray-100 pt-4 text-[11px] text-gray-500">
            <span className="flex items-center gap-1">
              <ShieldIcon width={13} height={13} className="text-brand-600" /> SSL Secured
            </span>
            <span className="flex items-center gap-1">
              <CheckIcon width={13} height={13} className="text-brand-600" /> 50K+ Users
            </span>
            <span className="flex items-center gap-1">
              <StarIcon width={13} height={13} className="text-amber-500" /> 4.9 Rating
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
