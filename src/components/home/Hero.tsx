"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/ui/icons";

const slides = [
  {
    title: "Fresh Products Delivered to your Door",
    subtitle: "Get 20% off your first order",
    primary: "Shop Now",
    secondary: "View Deals",
  },
  {
    title: "Premium Quality Guaranteed",
    subtitle: "Fresh from farm to your table",
    primary: "Shop Now",
    secondary: "Learn More",
  },
  {
    title: "Fast & Free Delivery",
    subtitle: "Same day delivery available",
    primary: "Order Now",
    secondary: "Delivery Info",
  },
];

export default function Hero() {
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => setSlide((current) => (current + 1) % slides.length), 6500);
    return () => window.clearInterval(timer);
  }, []);

  const current = slides[slide];

  return (
    <section className="relative h-[400px] w-full overflow-hidden bg-brand-600">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/hero-produce.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-r from-brand-500/90 to-brand-400/50" />
      <div className="container-page relative flex h-full items-center">
        <div className="w-full pl-8 pr-8">
          <div className="max-w-sm text-white">
            <h1 className="text-[30px] font-bold leading-9">{current.title}</h1>
            <p className="mt-4 text-base font-medium text-white">{current.subtitle}</p>
            <div className="mt-6 flex flex-wrap gap-2">
              <Link
                href="/products"
                className="rounded-lg border-2 border-white bg-white px-6 py-2 text-base font-semibold text-brand-600 transition hover:bg-brand-50"
              >
                {current.primary}
              </Link>
              <Link
                href="/products?sort=-price"
                className="rounded-lg border-2 border-white px-6 py-2 text-base font-semibold text-white transition hover:bg-white/10"
              >
                {current.secondary}
              </Link>
            </div>
          </div>
        </div>
      </div>
      <button
        type="button"
        onClick={() => setSlide((value) => (value - 1 + slides.length) % slides.length)}
        aria-label="Previous slide"
        className="absolute left-4 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white text-gray-600 shadow-md transition hover:bg-gray-100"
      >
        <ChevronLeftIcon width={18} height={18} />
      </button>
      <button
        type="button"
        onClick={() => setSlide((value) => (value + 1) % slides.length)}
        aria-label="Next slide"
        className="absolute right-4 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white text-gray-600 shadow-md transition hover:bg-gray-100"
      >
        <ChevronRightIcon width={18} height={18} />
      </button>
      <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
        {slides.map((item, index) => (
          <button
            key={item.title}
            type="button"
            onClick={() => setSlide(index)}
            aria-label={`Go to slide ${index + 1}`}
            className={`h-2 rounded-full transition-all ${
              index === slide ? "w-6 bg-white" : "w-2 bg-white/60 hover:bg-white/80"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
