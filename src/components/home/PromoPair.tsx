import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/icons";

const promos = [
  {
    badge: "Deal of the Day",
    title: "Fresh Organic Fruits",
    text: "Get up to 40% off on selected organic fruits",
    off: "40% OFF",
    code: "ORGANIC40",
    cta: "Shop Now",
    href: "/products?sort=-price",
    tone: "bg-gradient-to-br from-brand-500 to-brand-700",
  },
  {
    badge: "New Arrivals",
    title: "Exotic Vegetables",
    text: "Discover our latest collection of premium vegetables",
    off: "25% OFF",
    code: "FRESH25",
    cta: "Explore Now",
    href: "/products",
    tone: "bg-gradient-to-br from-orange-500 to-rose-500",
  },
];

export default function PromoPair() {
  return (
    <section className="container-page py-10">
      <div className="grid gap-6 md:grid-cols-2">
        {promos.map((promo) => (
          <div key={promo.title} className={`relative overflow-hidden rounded-2xl ${promo.tone} p-8 text-white sm:p-10`}>
            <span className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-white/10" aria-hidden />
            <div className="relative">
              <span className="inline-flex rounded-full bg-white/20 px-4 py-1.5 text-sm font-medium text-white">
                {promo.badge}
              </span>
              <h3 className="mt-4 text-[30px] font-bold leading-9">{promo.title}</h3>
              <p className="mt-2 text-base text-white/90">{promo.text}</p>
              <div className="mt-4 flex flex-wrap items-baseline gap-3">
                <span className="text-[30px] font-bold leading-9">{promo.off}</span>
                <span className="text-sm text-white/80">
                  Use code: <span className="font-semibold text-white">{promo.code}</span>
                </span>
              </div>
              <Link
                href={promo.href}
                className="mt-6 inline-flex items-center gap-2 rounded-lg border-2 border-white bg-white px-4 py-2 text-base font-semibold text-gray-900 transition hover:bg-white/90"
              >
                {promo.cta}
                <ArrowRightIcon width={16} height={16} />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
