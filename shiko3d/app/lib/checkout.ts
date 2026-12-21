import { site } from "~/config/site";
import type { CartLine } from "~/lib/cart";
import { formatPrice } from "~/lib/format";

/**
 * The one place checkout is wired up. Every Checkout button asks this file
 * what to do, so switching to real payments later means changing only this file.
 *
 * Today: no payment system. Checkout sends you the order as a ready-written
 * message, on WhatsApp (if `site.checkout.whatsapp` is set) or by email (if
 * `site.checkout.email` is set). You reply to arrange payment (UPI etc.) and delivery.
 *
 * Later: swap `checkoutHref` for a real checkout (Razorpay, Shopify...), which
 * needs a small server to create the payment.
 */

export function orderMessage(lines: CartLine[]) {
  const rows = lines.map((l) => {
    const name = l.variantLabel ? `${l.product.name} (${l.variantLabel})` : l.product.name;
    return `• ${l.qty} × ${name} = ${formatPrice(l.lineTotal)}`;
  });
  const total = lines.reduce((sum, l) => sum + l.lineTotal, 0);
  return [`Hi ${site.name}! I'd like to order:`, "", ...rows, "", `Total: ${formatPrice(total)}`].join("\n");
}

export type CheckoutTarget = { href: string; label: string } | null;

/** Where the Checkout button goes, or null if no way to order is set up yet. */
export function checkoutTarget(lines: CartLine[]): CheckoutTarget {
  if (lines.length === 0) return null;
  const text = orderMessage(lines);
  const phone = site.checkout.whatsapp.replace(/\D/g, "");
  if (phone) return { href: `https://wa.me/${phone}?text=${encodeURIComponent(text)}`, label: "Order on WhatsApp" };
  if (site.checkout.email) {
    const subject = encodeURIComponent(`Order from ${site.name}`);
    return { href: `mailto:${site.checkout.email}?subject=${subject}&body=${encodeURIComponent(text)}`, label: "Order by email" };
  }
  return null;
}
