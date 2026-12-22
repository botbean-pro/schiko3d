import { site } from "~/config/site";
import type { CartLine } from "~/lib/cart";
import { formatPrice } from "~/lib/format";

/**
 * The one place checkout is wired up. The cart asks this file where its
 * Checkout button and backup links go.
 *
 * Today: no payment system. Checkout sends you the order as a ready-written
 * message, on WhatsApp or by email (see `site.checkout`). You reply to arrange
 * payment (UPI etc.) and delivery.
 *
 * Later: a real checkout like Razorpay. The payment has to be created and
 * checked on the server, which this site already has (React Router actions).
 */

export function orderMessage(lines: CartLine[]) {
  const rows = lines.map((l) => {
    const name = l.variantLabel ? `${l.product.name} (${l.variantLabel})` : l.product.name;
    return `• ${l.qty} × ${name} = ${formatPrice(l.lineTotal)}`;
  });
  const total = lines.reduce((sum, l) => sum + l.lineTotal, 0);
  return [`Hi ${site.name}! I'd like to order:`, "", ...rows, "", `Total: ${formatPrice(total)}`].join("\n");
}

/** A WhatsApp chat, with `text` typed in if given. wa.me wants the number as plain digits, country code first. */
const whatsappChat = (number: string, text?: string) =>
  `https://wa.me/${number.replace(/\D/g, "")}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

/** One way to send the order. */
export type OrderLink = {
  href: string;
  /** For the big button: "Order on WhatsApp". */
  label: string;
  /** For the line of backups under it: "WhatsApp +91 98765 43210". */
  short: string;
};

/**
 * Every way to send this order, the main one first: each WhatsApp number, then
 * email. Empty if the cart is empty or no way to order is set up yet.
 */
export function orderLinks(lines: CartLine[]): OrderLink[] {
  if (lines.length === 0) return [];
  const text = orderMessage(lines);
  const { whatsapp, email } = site.checkout;

  const links = whatsapp.map((number) => ({
    href: whatsappChat(number, text),
    label: "Order on WhatsApp",
    short: `WhatsApp ${number}`,
  }));
  if (email) {
    const subject = encodeURIComponent(`Order from ${site.name}`);
    // Email links need Windows-style line breaks.
    const body = encodeURIComponent(text.replaceAll("\n", "\r\n"));
    links.push({ href: `mailto:${email}?subject=${subject}&body=${body}`, label: "Order by email", short: "email us" });
  }
  return links;
}

/**
 * Where customers can call, or null if no number takes calls. It opens the
 * WhatsApp chat, where they tap the phone icon: links that start a call
 * straight away only work for numbers on WhatsApp's business Cloud API.
 */
export function callLink(): Pick<OrderLink, "href" | "short"> | null {
  const { call } = site.checkout;
  return call ? { href: whatsappChat(call), short: `WhatsApp ${call}` } : null;
}
