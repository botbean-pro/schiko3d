import { useEffect, useRef } from "react";
import { useLocation } from "react-router";
import { site } from "~/config/site";
import { smoothHashClick } from "~/lib/scroll";
import { radii } from "~/config/theme";
import { Button } from "~/components/Button/Button";
import { PrintedText } from "~/components/PrintedText/PrintedText";
import { Blob, Wave } from "~/components/Shapes/Shapes";
import { Squircle } from "~/components/Squircle/Squircle";
import { FloatingBackground, type FloatingItem } from "../../components/FloatingBackground/FloatingBackground";
import { PrintRig } from "./PrintRig";
import { startPrintIntro } from "./printIntro";
import "./Hero.css";
import "./PrintIntro.css";

export type HeroProps<T> = {
  /** Things floating behind the title. */
  items: FloatingItem<T>[];
  onInspect: (item: FloatingItem<T>) => void;
};

export function Hero<T>({ items, onInspect }: HeroProps<T>) {
  const { pathname } = useLocation();
  // Items float behind the title (so it has no boxy hitbox) but don't start there,
  // and bounce off the hint so it stays readable.
  const contentRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLElement>(null);

  // First visit: print the title in place (see lib/intro.ts).
  useEffect(() => startPrintIntro(), []);

  return (
    <section className="hero" aria-labelledby="hero-title">
      <Blob className="hero__blob hero__blob--a" seed={7} />
      <Blob className="hero__blob hero__blob--b" seed={19} />
      <Blob className="hero__blob hero__blob--c" seed={42} />

      <FloatingBackground
        className="hero__float"
        items={items}
        onInspect={onInspect}
        obstacles={[hintRef]}
        keepClear={[contentRef]}
        physics={site.physics}
        describedBy="hero-hint"
      />

      <div ref={contentRef} className="hero__content">
        <div className="hero__print">
          <PrintedText as="h1" id="hero-title" className="htitle" text={site.name} drop />
          <PrintRig text={site.name} />
        </div>
        <p className="hero__tagline">{site.hero.tagline}</p>
        <Button
          className="hero__cta"
          variant="solid"
          size="lg"
          to={site.hero.cta.to}
          onClick={(event) => smoothHashClick(event, site.hero.cta.to, pathname)}
        >
          {site.hero.cta.label}
        </Button>
      </div>

      <Squircle as="p" ref={hintRef} id="hero-hint" className="hero__hint" radius={radii.pill}>
        <span className="hero__hint-mouse">{site.hero.hint}</span>
        <span className="hero__hint-touch">{site.hero.hintTouch}</span>
      </Squircle>
      <Wave className="hero__wave" />
    </section>
  );
}
