const features = [
  { icon: "truck", title: "Free Shipping", text: "On orders over 500 EGP", tone: "bg-blue-50 text-blue-500" },
  { icon: "shield", title: "Secure Payment", text: "100% secure transactions", tone: "bg-emerald-50 text-emerald-500" },
  { icon: "refresh", title: "Easy Returns", text: "14-day return policy", tone: "bg-orange-50 text-orange-500" },
  { icon: "support", title: "24/7 Support", text: "Dedicated support team", tone: "bg-purple-50 text-purple-500" },
];

export default function FeatureStrip() {
  return (
    <section className="border-b border-gray-100 bg-gray-50 py-8">
      <div className="container-page">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((item) => (
            <div key={item.title} className="flex items-center gap-3 rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
              <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${item.tone}`}>
                <span className="block h-5 w-5">
                  {item.icon === "truck" && <TruckGlyph />}
                  {item.icon === "shield" && <ShieldGlyph />}
                  {item.icon === "refresh" && <RefreshGlyph />}
                  {item.icon === "support" && <SupportGlyph />}
                </span>
              </span>
              <div>
                <p className="text-sm font-semibold text-gray-800">{item.title}</p>
                <p className="whitespace-nowrap text-xs text-gray-500">{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function TruckGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} className="h-full w-full">
      <path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 2-1.6L21 8H6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="10" cy="20" r="1.4" />
      <circle cx="18" cy="20" r="1.4" />
    </svg>
  );
}

function ShieldGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} className="h-full w-full">
      <path d="M12 3l7 3v5.5c0 4.4-3 7.6-7 9.5-4-1.9-7-5.1-7-9.5V6l7-3Z" strokeLinejoin="round" />
      <path d="m9 12 2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function RefreshGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} className="h-full w-full">
      <path d="M20 11a8 8 0 1 0-2.3 5.7" strokeLinecap="round" />
      <path d="M20 5v6h-6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function SupportGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} className="h-full w-full">
      <path d="M4 13v-1a8 8 0 0 1 16 0v1" strokeLinecap="round" />
      <rect x="2.5" y="13" width="4" height="6" rx="2" />
      <rect x="17.5" y="13" width="4" height="6" rx="2" />
      <path d="M19.5 19a3.5 3.5 0 0 1-3.5 3h-2" strokeLinecap="round" />
    </svg>
  );
}
