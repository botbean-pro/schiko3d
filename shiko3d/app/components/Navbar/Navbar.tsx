import { Link, useLocation } from "react-router";
import { site, type NavLinkConfig } from "~/config/site";
import { radii } from "~/config/theme";
import { smoothHashClick } from "~/lib/scroll";
import { Button } from "~/components/Button/Button";
import { CartButton } from "~/components/Cart/CartButton";
import { Squircle } from "~/components/Squircle/Squircle";
import "./Navbar.css";

export type NavbarProps = {
  brand?: string;
  links?: NavLinkConfig[];
};

/** Floating top bar. Links come from config/site.ts unless you pass your own. */
export function Navbar({ brand = site.name, links = site.nav.links }: NavbarProps) {
  const { pathname } = useLocation();
  // "/about/" is the same page as "/about". The pages made for GitHub Pages are built with the slash.
  const here = pathname.replace(/\/+$/, "") || "/";

  return (
    <header className="nav">
      <Squircle as="nav" className="nav__bar" radius={radii.lg} aria-label="Main">
        <Link to="/" className="nav__brand">
          {brand}
        </Link>
        <ul className="nav__links">
          {links.map((link) => (
            <li key={link.to}>
              <Button
                to={link.to}
                size="sm"
                variant={link.variant ?? "ghost"}
                aria-current={link.to === here ? "page" : undefined}
                onClick={(event) => smoothHashClick(event, link.to, pathname)}
              >
                {link.label}
              </Button>
            </li>
          ))}
          <li>
            <CartButton />
          </li>
        </ul>
      </Squircle>
    </header>
  );
}
