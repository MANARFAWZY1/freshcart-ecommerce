"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Spinner } from "@/components/ui/Loader";
import { CartIcon, CheckIcon, EyeIcon, FacebookIcon, GoogleIcon, HeadsetIcon, MailIcon, ShieldIcon, StarIcon, TruckIcon } from "@/components/ui/icons";
import GroceryIllustration from "@/components/auth/GroceryIllustration";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { getErrorMessage } from "@/services/api";
import { loginSchema, type LoginValues } from "@/schemas/loginSchema";

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/";
  const { login } = useAuth();
  const { toast } = useToast();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);


  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (values: LoginValues) => {
    setSubmitting(true);
    setError("");
    try {
      const user = await login(values.email, values.password);
      toast(`Welcome back, ${user.name.split(" ")[0]}.`);
      router.push(redirect);
    } catch (err) {
      setError(getErrorMessage(err, "Incorrect email or password."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container-page py-10">
      <div className="grid items-start gap-8 lg:grid-cols-2">
        <div className="hidden lg:block">
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <GroceryIllustration className="mx-auto w-full max-w-[430px]" />
          </div>
          <h2 className="mt-6 text-center text-xl font-bold text-ink">FreshCart - Your One-Stop Shop for Fresh Products</h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Join thousands of happy customers who trust FreshCart for their daily grocery needs
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-5 text-xs text-gray-500">
            <span className="flex items-center gap-1.5">
              <TruckIcon width={15} height={15} className="text-brand-600" /> Free Delivery
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldIcon width={15} height={15} className="text-brand-600" /> Secure Payment
            </span>
            <span className="flex items-center gap-1.5">
              <HeadsetIcon width={15} height={15} className="text-brand-600" /> 24/7 Support
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-10">
          <Link href="/" className="flex items-center justify-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
              <CartIcon width={18} height={18} />
            </span>
            <span className="text-xl font-extrabold text-ink">
              Fresh<span className="text-brand-600">Cart</span>
            </span>
          </Link>
          <h1 className="mt-5 text-center text-2xl font-bold text-ink">Welcome Back!</h1>
          <p className="mt-1 text-center text-sm text-gray-500">Sign in to continue your fresh shopping experience</p>

          <div className="mt-6 space-y-2">
            <button
              type="button"
              onClick={() => toast("Google sign-in is not available in this project. Use your email and password.", "info")}
              className="flex h-[52px] w-full items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white text-[15px] font-medium text-gray-700 transition hover:bg-gray-50"
            >
              <GoogleIcon width={17} height={17} /> Continue with Google
            </button>
            <button
              type="button"
              onClick={() => toast("Facebook sign-in is not available in this project. Use your email and password.", "info")}
              className="flex h-[52px] w-full items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white text-[15px] font-medium text-gray-700 transition hover:bg-gray-50"
            >
              <FacebookIcon width={17} height={17} /> Continue with Facebook
            </button>
          </div>

          <div className="my-5 flex items-center gap-3 text-[11px] font-medium uppercase tracking-wide text-gray-400">
            <span className="h-px flex-1 bg-gray-200" />
            Or continue with email
            <span className="h-px flex-1 bg-gray-200" />
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label htmlFor="email" className="field-label">Email Address</label>
              <div className="relative">
                <MailIcon width={16} height={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input id="email" type="email" autoComplete="email" className="field-input h-[52px] rounded-xl pl-9 text-base" placeholder="Enter your email" {...register("email")} />
              </div>
              {errors.email && <p className="field-error">{errors.email.message}</p>}
            </div>
            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="field-label">Password</label>
                <Link href="/forgot-password" className="mb-1 text-xs font-medium text-brand-600 hover:underline">
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  className="field-input h-[52px] rounded-xl pr-10 text-base"
                  placeholder="Enter your password"
                  {...register("password")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1.5 text-gray-400 hover:text-gray-600"
                >
                  <EyeIcon width={16} height={16} />
                </button>
              </div>
              {errors.password && <p className="field-error">{errors.password.message}</p>}
            </div>

            <label className="flex items-center gap-2 text-sm text-gray-600">
              <input type="checkbox" className="rounded border-gray-300" /> Keep me signed in
            </label>

            {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

            <button type="submit" disabled={submitting} className="btn-primary h-[52px] w-full rounded-xl text-lg">
              {submitting ? <Spinner className="h-4 w-4 border-white" /> : "Sign In"}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-gray-500">
            New to FreshCart?{" "}
            <Link href="/register" className="font-semibold text-brand-600 hover:underline">
              Create an account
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
