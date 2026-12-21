import { formatPrice } from "~/lib/format";
import "./Price.css";

export type PriceProps = {
  price: number;
  /** Higher "was" price, shown crossed out. */
  compareAt?: number;
  /** Show "From" before it, for products whose variants cost different amounts. */
  from?: boolean;
  /** Show "Save ₹30" after it. */
  showSaving?: boolean;
  className?: string;
};

/** A price, with an optional crossed-out "was" price and saving. */
export function Price({ price, compareAt, from, showSaving, className }: PriceProps) {
  const onSale = compareAt !== undefined && compareAt > price;
  return (
    <span className={`price${className ? ` ${className}` : ""}`}>
      {from && <span className="price__from">From </span>}
      {onSale && (
        <s className="price__was">
          <span className="price__sr">Was </span>
          {formatPrice(compareAt)}
        </s>
      )}
      <span className="price__now">
        {onSale && <span className="price__sr">, now </span>}
        {formatPrice(price)}
      </span>
      {onSale && showSaving && <span className="price__save">Save {formatPrice(compareAt - price)}</span>}
    </span>
  );
}
