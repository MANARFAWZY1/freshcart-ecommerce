import Link from "next/link";
import {
  CardIcon,
  CartIcon,
  HeadsetIcon,
  InstagramIcon,
  MailIcon,
  PhoneIcon,
  PinIcon,
  RefreshIcon,
  ShieldIcon,
  TruckIcon,
  TwitterIcon,
  YoutubeIcon,
} from "@/components/ui/icons";

const footerServices = [
  { icon: TruckIcon, title: "Free Shipping", text: "On orders over 500 EGP" },
  { icon: RefreshIcon, title: "Easy Returns", text: "14-day return policy" },
  { icon: ShieldIcon, title: "Secure Payment", text: "100% secure checkout" },
  { icon: HeadsetIcon, title: "24/7 Support", text: "Contact us anytime" },
];

const columns = [
  {
    title: "Shop",
    links: [
      { label: "All Products", href: "/products" },
      { label: "Categories", href: "/categories" },
      { label: "Brands", href: "/brands" },
      { label: "Electronics", href: "/products" },
      { label: "Men's Fashion", href: "/products" },
      { label: "Women's Fashion", href: "/products" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "My Account", href: "/profile" },
      { label: "Order History", href: "/orders" },
      { label: "Wishlist", href: "/wishlist" },
      { label: "Shopping Cart", href: "/cart" },
      { label: "Sign In", href: "/login" },
      { label: "Create Account", href: "/register" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Contact Us", href: "/profile" },
      { label: "Help Center", href: "/forgot-password" },
      { label: "Shipping Info", href: "/products" },
      { label: "Returns & Refunds", href: "/orders" },
      { label: "Track Order", href: "/orders" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy Policy", href: "/" },
      { label: "Terms of Service", href: "/" },
      { label: "Cookie Policy", href: "/" },
    ],
  },
];

const socials = [
  { label: "Facebook", icon: FacebookGlyph },
  { label: "Twitter", icon: TwitterIcon },
  { label: "Instagram", icon: InstagramIcon },
  { label: "YouTube", icon: YoutubeIcon },
];

const payments = ["Visa", "Mastercard", "PayPal"];

export default function Footer() {
  return (
    <footer className="mt-16">
      <div className="border-t border-brand-100 bg-brand-50">
        <div className="container-page grid gap-6 py-8 sm:grid-cols-2 lg:grid-cols-4">
          {footerServices.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-brand-100 text-brand-600">
                <Icon width={20} height={20} />
              </span>
              <div>
                <p className="text-sm font-semibold text-gray-800">{title}</p>
                <p className="text-xs text-gray-500">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-[#0f1b2d] text-slate-300">
        <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1fr]">
          <div>
            <Link href="/" className="inline-flex items-center gap-2 rounded-lg bg-white px-3 py-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-brand-600 text-white">
                <CartIcon width={16} height={16} />
              </span>
              <span className="text-lg font-extrabold text-gray-900">
                Fresh<span className="text-brand-600">Cart</span>
              </span>
            </Link>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-slate-400">
              FreshCart is your one-stop destination for quality products. From fashion to electronics, we bring you the
              best brands at competitive prices with a seamless shopping experience.
            </p>
            <ul className="mt-5 space-y-2.5 text-sm text-slate-400">
              <li className="flex items-center gap-2">
                <PhoneIcon width={15} height={15} className="text-brand-400" />
                +1 (800) 123-4567
              </li>
              <li className="flex items-center gap-2">
                <MailIcon width={15} height={15} className="text-brand-400" />
                support@freshcart.com
              </li>
              <li className="flex items-start gap-2">
                <PinIcon width={15} height={15} className="mt-0.5 text-brand-400" />
                123 Commerce Street, New York, NY 10001
              </li>
            </ul>
            <div className="mt-6 flex items-center gap-2">
              {socials.map(({ label, icon: Icon }) => (
                <span
                  key={label}
                  title={label}
                  aria-label={label}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-slate-300"
                >
                  <Icon width={16} height={16} />
                </span>
              ))}
            </div>
          </div>

          {columns.map((column) => (
            <div key={column.title}>
              <h3 className="mb-4 text-sm font-semibold text-white">{column.title}</h3>
              <ul className="space-y-2.5 text-sm text-slate-400">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="transition hover:text-brand-400">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-white/10 py-5">
          <div className="container-page flex flex-col items-center justify-between gap-3 sm:flex-row">
            <p className="text-xs text-slate-500">© 2026 FreshCart. All rights reserved.</p>
            <div className="flex items-center gap-5 text-xs text-slate-400">
              {payments.map((label) => (
                <span key={label} className="inline-flex items-center gap-1.5">
                  <CardIcon width={16} height={16} />
                  {label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FacebookGlyph(props: { width?: number; height?: number }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" width={props.width} height={props.height}>
      <path d="M13.5 21v-8h2.7l.4-3.1h-3.1V7.9c0-.9.3-1.5 1.6-1.5h1.6V3.6A21 21 0 0 0 14.3 3.5c-2.4 0-4 1.4-4 4.1v2.3H7.6V13h2.7v8h3.2Z" />
    </svg>
  );
}
