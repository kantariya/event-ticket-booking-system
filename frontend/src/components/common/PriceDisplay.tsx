import { formatPrice } from "../../utils/format";

export function PriceDisplay({
  amount,
  className = "",
}: {
  amount: number;
  className?: string;
}) {
  return (
    <span className={`font-semibold tabular-nums ${className}`}>
      {formatPrice(amount)}
    </span>
  );
}
