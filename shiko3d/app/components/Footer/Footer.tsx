import { Link, useLocation } from "react-router";
import { site } from "~/config/site";
import { smoothHashClick } from "~/lib/scroll";
import { Wave } from "~/components/Shapes/Shapes";
import "./Footer.css";

export function Footer() {
  const { pathname } = useLocation();
  return (
    <footer className="footer">
      <Wave className="footer__wave" height={70} wavelength={610} phase={2.2} />
      <div className="footer__inner">
        <Link to="/" className="footer__brand">
          {site.name}
        </Link>
        <nav aria-label="Footer">
          <ul className="footer__links">
            {site.footer.links.map((link) => (
              <li key={link.to}>
                <Link to={link.to} onClick={(event) => smoothHashClick(event, link.to, pathname)}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <p className="footer__note">
          © {new Date().getFullYear()} {site.name}
        </p>
      </div>
    </footer>
  );
}
