import { StarIcon } from "@/components/ui/icons";
import { clampRating } from "@/utils";

export default function Rating({
  value,
  count,
  size = 14,
  showValue = true,
}: {
  value: number;
  count?: number;
  size?: number;
  showValue?: boolean;
}) {
  const rating = clampRating(value);
  const rounded = Math.round(rating);
  return (
    <div className="flex items-center gap-2 text-amber-400">
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <StarIcon key={star} width={size} height={size} filled={star <= rounded} className={star <= rounded ? "" : "text-gray-300"} />
        ))}
      </div>
      {showValue && (
        <span className="text-xs text-gray-500">
          {rating.toFixed(1)}
          {typeof count === "number" && <span> ({count})</span>}
        </span>
      )}
    </div>
  );
}
