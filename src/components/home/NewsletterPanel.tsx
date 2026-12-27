import { AppleIcon, ArrowRightIcon, CheckIcon, MailIcon, PlayStoreIcon, StarIcon } from "@/components/ui/icons";

const perks = ["Fresh Picks Weekly", "Free Delivery Codes", "Members-Only Deals"];

export default function NewsletterPanel() {
  return (
    <section className="container-page pb-16 pt-10">
      <div className="grid gap-10 rounded-[40px] border border-brand-100 bg-gradient-to-br from-brand-50 via-white to-brand-50 p-8 lg:grid-cols-[1.15fr_0.85fr] lg:p-12">
        <div>
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 text-white">
              <MailIcon width={22} height={22} />
            </span>
            <div>
              <p className="text-xs font-bold tracking-[0.12em] text-brand-700">NEWSLETTER</p>
              <p className="text-xs text-gray-500">50,000+ subscribers</p>
            </div>
          </div>
          <h2 className="mt-5 text-3xl font-bold leading-tight text-gray-900 sm:text-4xl">
            Get the Freshest Updates
            <br />
            <span className="text-brand-600">Delivered Free</span>
          </h2>
          <p className="mt-3 text-base text-gray-500">Weekly recipes, seasonal offers &amp; exclusive member perks.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            {perks.map((perk) => (
              <span
                key={perk}
                className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-100 text-brand-600">
                  <CheckIcon width={12} height={12} />
                </span>
                {perk}
              </span>
            ))}
          </div>
          <form className="mt-6 flex flex-col gap-3 sm:flex-row" onSubmit={(event) => event.preventDefault()}>
            <input
              type="email"
              required
              placeholder="you@example.com"
              aria-label="Email address"
              className="h-12 w-full rounded-full border border-gray-300 bg-white px-5 text-sm text-gray-800 outline-none transition focus:border-brand-500"
            />
            <button
              type="submit"
              className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-brand-600 px-7 text-sm font-semibold text-white transition hover:bg-brand-700"
            >
              Subscribe
              <ArrowRightIcon width={16} height={16} />
            </button>
          </form>
          <p className="mt-3 text-xs text-gray-400">Unsubscribe anytime. No spam, ever.</p>
        </div>

        <div className="relative overflow-hidden rounded-3xl bg-[#0f1b2d] p-8 text-white">
          <span className="pointer-events-none absolute -right-12 -top-16 h-52 w-52 rounded-full bg-brand-500/10" aria-hidden />
          <div className="relative">
            <span className="inline-flex rounded-full bg-brand-600/20 px-3 py-1 text-[11px] font-semibold tracking-wide text-brand-300">
              MOBILE APP
            </span>
            <h3 className="mt-4 text-2xl font-bold">Shop Faster on Our App</h3>
            <p className="mt-2 text-sm text-slate-400">Get app-exclusive deals &amp; 15% off your first order.</p>
            <div className="mt-6 space-y-3">
              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5">
                <AppleIcon width={22} height={22} />
                <div>
                  <p className="text-[10px] uppercase tracking-wide text-slate-400">Download on</p>
                  <p className="text-sm font-semibold">App Store</p>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5">
                <PlayStoreIcon width={22} height={22} />
                <div>
                  <p className="text-[10px] uppercase tracking-wide text-slate-400">Get it on</p>
                  <p className="text-sm font-semibold">Google Play</p>
                </div>
              </div>
            </div>
            <div className="mt-6 flex items-center gap-2 text-xs text-slate-400">
              <span className="flex gap-0.5 text-amber-400">
                {[1, 2, 3, 4, 5].map((star) => (
                  <StarIcon key={star} width={12} height={12} />
                ))}
              </span>
              4.9 • 100K+ downloads
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
