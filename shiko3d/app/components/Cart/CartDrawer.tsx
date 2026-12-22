import { Fragment, useRef } from "react";
import { radii } from "~/config/theme";
import { cart, cartCount, cartLines, MAX_QTY, useCart } from "~/lib/cart";
import { callLink, orderLinks } from "~/lib/checkout";
import { formatPrice } from "~/lib/format";
import { useDialog } from "~/lib/useDialog";
import { Button } from "~/components/Button/Button";
import { MediaFrame } from "~/components/MediaFrame/MediaFrame";
import "./Cart.css";

/** WhatsApp opens in a new tab. Email links open the mail app, so a new tab would just be blank. */
const newTab = (href: string) => (href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : null);

/**
 * The cart panel, sliding in from the right. A native <dialog>, so Escape
 * closes it and focus stays inside while it's open.
 */
export function CartDrawer() {
  const { items, open } = useCart();
  const ref = useRef<HTMLDialogElement>(null);
  const lines = cartLines(items);
  const total = lines.reduce((sum, l) => sum + l.lineTotal, 0);
  const count = cartCount(items);
  const soldOut = lines.some((l) => l.soldOut);
  const [order, ...backups] = orderLinks(lines);
  const call = callLink();

  const { onCancel } = useDialog(ref, open, cart.close);

  return (
    <dialog
      ref={ref}
      className="cartd"
      tabIndex={-1}
      aria-labelledby="cartd-title"
      onCancel={onCancel}
      onClose={(event) => {
        if (event.target === event.currentTarget) cart.close();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) cart.close();
      }}
    >
      <div className="cartd__panel">
        <header className="cartd__head">
          <h2 id="cartd-title" className="cartd__title">
            Your cart
            {count > 0 && <span className="cartd__count">{count}</span>}
          </h2>
          <Button className="cartd__close" variant="soft" size="sm" onClick={() => cart.close()} aria-label="Close cart">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
            </svg>
          </Button>
        </header>

        {lines.length === 0 ? (
          <div className="cartd__empty">
            <p>Your cart is empty.</p>
            <Button variant="solid" to="/#shop" replace onClick={() => cart.close()}>
              Browse the shop
            </Button>
          </div>
        ) : (
          <>
            <ul className="cartd__list">
              {lines.map((line) => (
                <li key={line.key} className="cartd__line">
                  <MediaFrame
                    className="cartd__thumb"
                    src={line.image}
                    alt=""
                    seed={line.product.id}
                    radius={radii.sm}
                    fit="cover"
                    sizes="72px"
                  />
                  <div className="cartd__info">
                    <p className="cartd__name">{line.product.name}</p>
                    {line.variantLabel && <p className="cartd__variant">{line.variantLabel}</p>}
                    <p className="cartd__unit">{formatPrice(line.unitPrice)} each</p>
                    {line.soldOut && <p className="cartd__warn">Sold out, remove to check out</p>}
                  </div>
                  <div className="cartd__side">
                    <p className="cartd__total">{formatPrice(line.lineTotal)}</p>
                    <div className="cartd__qty" role="group" aria-label={`Quantity of ${line.product.name}`}>
                      <button
                        type="button"
                        onClick={() => cart.setQty(line.key, line.qty - 1)}
                        aria-label={line.qty === 1 ? "Remove" : "One less"}
                      >
                        {line.qty === 1 ? (
                          <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
                            <path
                              d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        ) : (
                          "−"
                        )}
                      </button>
                      <span aria-live="polite">{line.qty}</span>
                      <button
                        type="button"
                        onClick={() => cart.setQty(line.key, line.qty + 1)}
                        disabled={line.qty >= MAX_QTY}
                        aria-label="One more"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <footer className="cartd__foot">
              <div className="cartd__sum">
                <span>Total</span>
                <strong>{formatPrice(total)}</strong>
              </div>
              {order && !soldOut ? (
                <Button className="cartd__checkout" variant="solid" size="lg" href={order.href} {...newTab(order.href)}>
                  {order.label}
                </Button>
              ) : (
                <Button className="cartd__checkout" variant="soft" size="lg" disabled>
                  {order ? "Remove sold-out items" : "Checkout coming soon"}
                </Button>
              )}
              <p className="cartd__note">
                {order
                  ? "Your order is written out for you. Press send, and we'll reply to sort out payment and delivery."
                  : "Ordering opens soon. Your cart is saved on this device."}
              </p>
              {!soldOut && backups.length > 0 && (
                <p className="cartd__note">
                  You can also{" "}
                  {backups.map((link, i) => (
                    <Fragment key={link.href}>
                      {i > 0 && (i === backups.length - 1 ? " or " : ", ")}
                      <a href={link.href} {...newTab(link.href)}>
                        {link.short}
                      </a>
                    </Fragment>
                  ))}
                  .
                </p>
              )}
              {call && (
                <p className="cartd__note">
                  Want to call? Open{" "}
                  <a href={call.href} {...newTab(call.href)}>
                    {call.short}
                  </a>{" "}
                  and tap the phone icon.
                </p>
              )}
            </footer>
          </>
        )}
      </div>
    </dialog>
  );
}
