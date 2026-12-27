import Link from "next/link";
import { ArrowRightIcon } from "./icons";

export default function SectionHeading({
  title,
  accent,
  subtitle,
  href,
  linkLabel = "View all",
}: {
  title: string;
  accent?: string;
  subtitle?: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
      <div>
        <div className="flex items-center gap-3">
          <span className="h-8 w-1.5 rounded-full bg-gradient-to-b from-brand-400 to-brand-600" aria-hidden />
          <h2 className="text-2xl font-bold leading-9 text-gray-900 sm:text-[30px]">
            {title}
            {accent ? <span className="text-brand-600"> {accent}</span> : null}
          </h2>
        </div>
        {subtitle && <p className="mt-2 pl-[18px] text-sm text-gray-500">{subtitle}</p>}
      </div>
      {href && (
        <Link
          href={href}
          className="inline-flex items-center gap-1.5 text-base font-medium text-brand-600 transition hover:text-brand-700"
        >
          {linkLabel}
          <ArrowRightIcon width={17} height={17} />
        </Link>
      )}
    </div>
  );
}
