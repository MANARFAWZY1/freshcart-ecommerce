"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { getCategories } from "@/services/api";
import type { Category } from "@/types";
import { cn } from "@/utils";
import {
  CartIcon,
  ChevronDownIcon,
  CloseIcon,
  GiftIcon,
  HeadsetIcon,
  HeartIcon,
  MailIcon,
  MenuIcon,
  PhoneIcon,
  SearchIcon,
  TruckIcon,
  UserIcon,
  UserPlusIcon,
} from "@/components/ui/icons";

const links = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Shop" },
  { href: "/categories", label: "Categories", hasMenu: true },
  { href: "/brands", label: "Brands" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const { count } = useCart();
  const { products: wishlist } = useWishlist();
  const [query, setQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMobileOpen(false);
    setAccountOpen(false);
    setCategoriesOpen(false);
  }, [pathname]);

  useEffect(() => {
    getCategories({ limit: 6 })
      .then((response) => setCategories(response.data ?? []))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(event.target as Node)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const value = query.trim();
    router.push(value ? `/products?keyword=${encodeURIComponent(value)}` : "/products");
  };

  return (
    <header className="sticky top-0 z-40 bg-white shadow-sm">
      <div className="hidden border-b border-gray-100 text-sm lg:block">
        <div className="container-page flex h-10 items-center justify-between text-gray-500">
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-2">
              <TruckIcon width={13} height={13} className="text-brand-600" />
              Free Shipping on Orders 500 EGP
            </span>
            <span className="flex items-center gap-2">
              <GiftIcon width={13} height={13} className="text-brand-600" />
              New Arrivals Daily
            </span>
          </div>
          <div className="flex items-center gap-5">
            <a href="tel:+18001234567" className="flex items-center gap-2 transition-colors hover:text-brand-600">
              <PhoneIcon width={13} height={13} />
              +1 (800) 123-4567
            </a>
            <a href="mailto:support@freshcart.com" className="flex items-center gap-2 transition-colors hover:text-brand-600">
              <MailIcon width={13} height={13} />
              support@freshcart.com
            </a>
            <span className="h-4 w-px bg-gray-200" />
            <Link href="/login" className="flex items-center gap-1.5 font-medium transition-colors hover:text-brand-600">
              <UserIcon width={13} height={13} />
              Sign In
            </Link>
            <Link href="/register" className="flex items-center gap-1.5 font-medium transition-colors hover:text-brand-600">
              <UserPlusIcon width={13} height={13} />
              Sign Up
            </Link>
          </div>
        </div>
      </div>

      <div className="container-page flex h-16 items-center gap-4 lg:h-[72px] lg:gap-6">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white lg:h-9 lg:w-9">
            <CartIcon width={19} height={19} />
          </span>
          <span className="text-xl font-extrabold tracking-tight text-ink">
            Fresh<span className="text-brand-600">Cart</span>
          </span>
        </Link>

        <form onSubmit={submitSearch} className="relative flex min-w-[200px] max-w-2xl flex-1 items-center">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            type="search"
            placeholder="Search for products, brands and more..."
            aria-label="Search products"
            className="w-full rounded-full border border-gray-200 bg-gray-50 py-2.5 pl-4 pr-14 text-sm text-ink outline-none transition focus:border-brand-400 focus:bg-white"
          />
          <button
            type="submit"
            aria-label="Search"
            className="absolute right-1 flex h-9 w-9 items-center justify-center rounded-full bg-brand-600 text-white transition hover:bg-brand-700"
          >
            <SearchIcon width={16} height={16} />
          </button>
        </form>

        <nav className="hidden items-center gap-5 lg:flex">
          {links.map((link) => {
            const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            if (link.hasMenu) {
              return (
                <div
                  key={link.href}
                  className="relative"
                  onMouseEnter={() => setCategoriesOpen(true)}
                  onMouseLeave={() => setCategoriesOpen(false)}
                >
                  <Link
                    href={link.href}
                    className={cn(
                      "flex items-center gap-1 text-sm font-medium transition-colors hover:text-brand-600",
                      active ? "text-brand-600" : "text-gray-700",
                    )}
                  >
                    {link.label}
                    <ChevronDownIcon width={12} height={12} className={categoriesOpen ? "rotate-180 transition-transform" : "transition-transform"} />
                  </Link>
                  <div
                    className={cn(
                      "absolute left-0 top-full min-w-[210px] rounded-xl border border-gray-100 bg-white py-2 shadow-xl transition-all",
                      categoriesOpen ? "visible opacity-100" : "invisible opacity-0",
                    )}
                  >
                    <Link href="/categories" className="block px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-brand-50 hover:text-brand-600">
                      All Categories
                    </Link>
                    {categories.map((category) => (
                      <Link
                        key={category._id}
                        href={`/categories/${category._id}`}
                        className="block px-4 py-2 text-sm text-gray-600 transition-colors hover:bg-brand-50 hover:text-brand-600"
                      >
                        {category.name}
                      </Link>
                    ))}
                  </div>
                </div>
              );
            }
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "text-sm font-medium transition-colors hover:text-brand-600",
                  active ? "text-brand-600" : "text-gray-700",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-1 lg:ml-0 lg:gap-2">
          <Link href="/orders" className="mr-2 hidden items-center gap-2 border-r border-gray-200 pr-3 xl:flex">
            <HeadsetIcon width={22} height={22} className="text-brand-600" />
            <span className="leading-tight">
              <span className="block text-xs font-semibold text-gray-800">Support</span>
              <span className="block text-[11px] text-gray-500">24/7 Help</span>
            </span>
          </Link>

          <Link
            href="/wishlist"
            className="group relative rounded-full p-2.5 text-gray-500 transition-colors hover:bg-gray-100 hover:text-brand-600"
            aria-label="Wishlist"
          >
            <HeartIcon width={20} height={20} />
            {wishlist.length > 0 && (
              <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-600 px-1 text-[10px] font-bold text-white">
                {wishlist.length}
              </span>
            )}
          </Link>
          <Link
            href="/cart"
            className="group relative rounded-full p-2.5 text-gray-500 transition-colors hover:bg-gray-100 hover:text-brand-600"
            aria-label="Cart"
          >
            <CartIcon width={20} height={20} />
            {count > 0 && (
              <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-600 px-1 text-[10px] font-bold text-white">
                {count}
              </span>
            )}
          </Link>

          {user ? (
            <div className="relative" ref={accountRef}>
              <button
                type="button"
                onClick={() => setAccountOpen((open) => !open)}
                className="flex items-center gap-2 rounded-full border border-gray-200 py-1 pl-1 pr-3 text-sm font-medium text-ink hover:border-brand-400"
                aria-expanded={accountOpen}
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">
                  {user.name?.slice(0, 1).toUpperCase() || "U"}
                </span>
                <span className="hidden max-w-24 truncate sm:block">{user.name?.split(" ")[0]}</span>
              </button>
              {accountOpen && (
                <div className="absolute right-0 mt-2 w-52 overflow-hidden rounded-xl border border-gray-100 bg-white py-1 shadow-xl">
                  <div className="border-b border-gray-100 px-4 py-2">
                    <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
                    <p className="truncate text-xs text-gray-500">{user.email}</p>
                  </div>
                  <Link href="/profile" className="block px-4 py-2 text-sm text-gray-600 hover:bg-gray-50">
                    My profile
                  </Link>
                  <Link href="/orders" className="block px-4 py-2 text-sm text-gray-600 hover:bg-gray-50">
                    My orders
                  </Link>
                  <Link href="/change-password" className="block px-4 py-2 text-sm text-gray-600 hover:bg-gray-50">
                    Change password
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      router.push("/");
                    }}
                    className="block w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                  >
                    Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/login"
              className="ml-1 hidden shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 sm:flex"
            >
              <UserIcon width={16} height={16} />
              Sign In
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            className="flex h-10 w-10 items-center justify-center rounded-full text-gray-600 lg:hidden"
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <CloseIcon width={22} height={22} /> : <MenuIcon width={22} height={22} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-gray-100 bg-white lg:hidden">
          <div className="container-page space-y-1 py-3">
            {links.map((link) => (
              <Link key={link.href} href={link.href} className="block rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-brand-50">
                {link.label}
              </Link>
            ))}
            {!user && (
              <div className="flex gap-2 pt-2">
                <Link href="/login" className="flex-1 rounded-lg bg-brand-600 px-3 py-2 text-center text-sm font-semibold text-white">
                  Sign In
                </Link>
                <Link href="/register" className="flex-1 rounded-lg border border-gray-200 px-3 py-2 text-center text-sm font-semibold text-gray-700">
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
