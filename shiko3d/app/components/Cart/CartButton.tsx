import { cart, cartCount, useCart } from "~/lib/cart";
import { Button } from "~/components/Button/Button";
import "./Cart.css";

/** The cart icon in the top bar, with a count of what's in it. */
export function CartButton() {
  const { items } = useCart();
  const count = cartCount(items);
  return (
    <Button
      className="cartbtn"
      size="sm"
      variant="ghost"
      onClick={() => cart.open()}
      aria-label={count ? `Cart, ${count} item${count === 1 ? "" : "s"}` : "Cart, empty"}
    >
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <path
          d="M3 4h2.2l2.1 10.2a1.6 1.6 0 0 0 1.6 1.3h7.9a1.6 1.6 0 0 0 1.6-1.2L20 8H6.2"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="9.5" cy="19.5" r="1.6" fill="currentColor" />
        <circle cx="16.5" cy="19.5" r="1.6" fill="currentColor" />
      </svg>
      {count > 0 && (
        <span key={count} className="cartbtn__count" aria-hidden="true">
          {count}
        </span>
      )}
    </Button>
  );
}
