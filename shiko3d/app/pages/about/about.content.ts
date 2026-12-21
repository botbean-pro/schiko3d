/**
 * Words and pictures for the About page. Fill these in whenever you're ready;
 * anything left empty is simply not shown.
 */

export type AboutSection = {
  heading: string;
  /** Separate paragraphs with a blank line. */
  body: string;
  /** Optional picture next to this section, e.g. "/about/printer.jpg". */
  image?: string;
  imageAlt?: string;
};

export type AboutContent = {
  title: string;
  /** One or two sentences under the title. */
  intro: string;
  /** Big picture under the intro, e.g. "/about/hero.jpg". */
  image?: string;
  imageAlt?: string;
  sections: AboutSection[];
  /** Shown while everything above is empty. */
  emptyNote: string;
};

export const aboutContent: AboutContent = {
  title: "About schiko 3d",
  intro: "",
  image: undefined,
  imageAlt: "",
  sections: [],
  emptyNote: "This page is still being written.",
};
