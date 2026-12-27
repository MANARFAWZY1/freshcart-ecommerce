"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Loader from "@/components/ui/Loader";

export default function AuthGate({
  children,
  title = "Sign in to continue",
  message = "This page shows your own account details, so you need to be signed in.",
}: {
  children: React.ReactNode;
  title?: string;
  message?: string;
}) {
  const { user, ready } = useAuth();
  const pathname = usePathname();

  if (!ready) return <Loader label="Checking your session..." />;

  if (!user) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center">
        <h1 className="text-xl font-semibold text-ink">{title}</h1>
        <p className="mt-2 text-sm text-slate-500">{message}</p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href={`/login?redirect=${encodeURIComponent(pathname)}`}
            className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Sign in
          </Link>
          <Link
            href={`/register?redirect=${encodeURIComponent(pathname)}`}
            className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-ink hover:border-brand-600 hover:text-brand-700"
          >
            Create account
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
