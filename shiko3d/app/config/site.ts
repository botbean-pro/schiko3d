import type { PhysicsSettings } from "~/pages/home/components/FloatingBackground/physics";

/**
 * Site-wide settings: names, links, words and physics.
 * Products and shop sections live in app/data/products.ts.
 */

export type NavLinkConfig = {
  label: string;
  /** A page ("/about") or a section on a page ("/#shop"). */
  to: string;
  /** "solid" makes it the dark blue button. */
  variant?: "solid" | "ghost";
};

export type SiteConfig = {
  name: string;
  description: string;
  nav: { links: NavLinkConfig[] };
  hero: {
    tagline: string;
    cta: { label: string; to: string };
    /** How-to line under the hero, for mouse users. */
    hint: string;
    /** Same, for phones and tablets, where things float by themselves and a tap opens them. */
    hintTouch: string;
    /** How many times each floating product appears in the hero. */
    copiesPerProduct: number;
    /** Products with more variant photos than that get one copy per photo, up to this many. */
    maxCopiesPerProduct: number;
    /** How many of them float on phones, where there's less room. */
    phoneItems: number;
    /** Every Nth floating tile is dark blue instead of white. 0 turns it off. */
    darkTileEvery: number;
  };
  shop: { title: string; intro: string; emptyText: string };
  currency: { code: string; locale: string };
  /**
   * How orders reach you. Checkout opens WhatsApp (or email, if there are no
   * numbers) with the order written out. Other numbers and the email show under
   * the button as backups. Leave both empty and Checkout says "coming soon".
   */
  checkout: {
    /** WhatsApp numbers with country code, shown as written. Orders go to the first one. */
    whatsapp: string[];
    /** The WhatsApp number customers can call. Leave it empty to hide the "Want to call?" line. */
    call: string;
    email: string;
  };
  physics: Partial<PhysicsSettings>;
  footer: { links: NavLinkConfig[] };
};

export const site: SiteConfig = {
  name: "schiko 3d",
  description: "3D-printed keychains, pen stands and more.",

  nav: {
    links: [
      { label: "About", to: "/about" },
      { label: "Shop", to: "/#shop", variant: "solid" },
    ],
  },

  hero: {
    tagline: "3D-printed keychains, pen stands and more.",
    cta: { label: "Browse the shop", to: "/#shop" },
    hint: "Grab anything and throw it. Right-click or press and hold to see details.",
    hintTouch: "Tap anything to see it up close.",
    copiesPerProduct: 3,
    maxCopiesPerProduct: 4,
    phoneItems: 6,
    darkTileEvery: 3,
  },

  shop: {
    title: "Shop",
    intro: "Every piece here is 3D printed. Open one to see it up close.",
    emptyText: "Nothing here yet. Check back soon.",
  },

  currency: { code: "INR", locale: "en-IN" },

  checkout: {
    whatsapp: ["+91 70506 25896", "+91 98911 66881"],
    call: "+91 70506 25896",
    email: "shriyankalra26@gmail.com",
  },

  // Tweak how the hero items move. See FloatingBackground/physics.ts for what each one does.
  // bounciness: 0 = thud, 1 = superball. airFriction: higher = throws slow down sooner.
  physics: {
    gravity: 0,
    bounciness: 0.55,
    airFriction: 0.02,
    idleDrift: 0.45,
  },

  footer: {
    links: [
      { label: "Shop", to: "/#shop" },
      { label: "About", to: "/about" },
    ],
  },
};
