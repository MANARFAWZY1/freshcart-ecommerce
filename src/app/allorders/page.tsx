"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Spinner } from "@/components/ui/Loader";

export default function AllOrdersPage() {
  const router = useRouter();

  useEffect(() => {
    const timer = window.setTimeout(() => router.replace("/orders"), 1500);
    return () => window.clearTimeout(timer);
  }, [router]);

  return (
    <div className="container-page flex min-h-[50vh] flex-col items-center justify-center gap-3 py-16 text-center">
      <Spinner />
      <p className="text-sm text-slate-600">Payment received. Taking you to your orders...</p>
    </div>
  );
}
