import { isRouteErrorResponse, Links, Meta, Outlet, Scripts, ScrollRestoration } from "react-router";

import type { Route } from "./+types/root";
import { Footer } from "./components/Footer/Footer";
import { Navbar } from "./components/Navbar/Navbar";
import { CartDrawer } from "./components/Cart/CartDrawer";
import { Button } from "./components/Button/Button";
import { PrintedText } from "./components/PrintedText/PrintedText";
import { introScript } from "./lib/intro";
import titleFont from "@fontsource/bagel-fat-one/files/bagel-fat-one-latin-400-normal.woff2?url";
import textFont from "@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2?url";
import "@fontsource/bagel-fat-one/latin-400.css";
import "@fontsource-variable/figtree/wght.css";
import "./app.css";

/** The fonts come with the site and start loading right away, because the intro prints the title in one of them. */
export const links: Route.LinksFunction = () =>
  [titleFont, textFont].map((href) => ({ rel: "preload", as: "font", type: "font/woff2", href, crossOrigin: "anonymous" }));

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    // The intro script below adds data-boot to <html> before React loads.
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#bfe0ff" />
        <Meta />
        <Links />
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

/** Every page shares the navbar and footer. */
export default function App() {
  return (
    <>
      <Navbar />
      <main>
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
    </>
  );
}

/** A big printed title, a line of text and a way back to the shop. */
function ErrorPage({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) {
  return (
    <main className="page-error">
      <PrintedText as="h1" className="page-error__title" text={title} drop />
      <p>{text}</p>
      <Button to="/#shop" variant="solid" size="lg">
        Go to the shop
      </Button>
      {children}
    </main>
  );
}

/** For addresses that don't exist. Keeps the usual top bar and footer. */
function NotFound() {
  return (
    <>
      <Navbar />
      <ErrorPage title="404" text="This page didn't print. The link may be old or have a typo." />
      <Footer />
      <CartDrawer />
    </>
  );
}

/**
 * GitHub Pages answers unknown addresses with 404.html, which shows this until
 * the app has loaded. Every real page is written out in full, so only 404.html uses it.
 */
export function HydrateFallback() {
  return <NotFound />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFound />;

  let details = "Something went wrong on our side. Try again in a moment.";
  let stack: string | undefined;
  if (isRouteErrorResponse(error)) {
    details = error.statusText || details;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  // Other errors stay bare, in case the top bar or footer is what broke.
  return (
    <ErrorPage title="Oops" text={details}>
      {stack && (
        <pre>
          <code>{stack}</code>
        </pre>
      )}
    </ErrorPage>
  );
}
