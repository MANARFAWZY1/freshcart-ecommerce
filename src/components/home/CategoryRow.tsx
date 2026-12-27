import Link from "next/link";
import SectionHeading from "@/components/ui/SectionHeading";
import type { Category } from "@/types";

export default function CategoryRow({ categories }: { categories: Category[] }) {
  return (
    <section className="container-page py-10">
      <SectionHeading title="Shop By" accent="Category" href="/categories" linkLabel="View All Categories" />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {categories.slice(0, 10).map((category) => (
          <Link
            key={category._id}
            href={`/categories/${category._id}`}
            className="group flex flex-col items-center rounded-lg bg-white p-4 text-center shadow-sm ring-1 ring-gray-100 transition duration-300 hover:-translate-y-0.5 hover:shadow-md hover:ring-brand-200"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={category.image}
              alt={category.name}
              className="h-20 w-20 rounded-full object-cover transition duration-300 group-hover:scale-105"
            />
            <h3 className="mt-3 line-clamp-1 w-full text-base font-medium text-gray-800 group-hover:text-brand-600">
              {category.name}
            </h3>
          </Link>
        ))}
      </div>
    </section>
  );
}
