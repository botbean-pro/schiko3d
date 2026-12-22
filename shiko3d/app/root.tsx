import { isRouteErrorResponse, Links, Meta, Outlet, Scripts, ScrollRestoration } from "react-router";

import type { Route } from "./+types/root";
import { Footer } from "./components/Footer/Footer";
import { Navbar } from "./components/Navbar/Navbar";
import { CartDrawer } from "./components/Cart/CartDrawer";
import { Button } from "./components/Button/Button";
import { PrintedText } from "./components/PrintedText/PrintedText";
import { introScript } from "./lib/intro";
import "./app.css";

export const links: Route.LinksFunction = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Bagel+Fat+One&family=Figtree:ital,wght@0,400..800;1,400..800&display=swap",
  },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    // The intro script below may add data-boot to <html> before React loads.
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#bfe0ff" />
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
        <Meta />
        <Links />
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

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const notFound = isRouteErrorResponse(error) && error.status === 404;
  let details = "Something went wrong on our side. Try again in a moment.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error) && !notFound) {
    details = error.statusText || details;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  const page = (
    <main className="page-error">
      <PrintedText as="h1" className="page-error__title" text={notFound ? "404" : "Oops"} drop />
      <p>{notFound ? "This page didn't print. The link may be old or have a typo." : details}</p>
      <Button to="/#shop" variant="solid" size="lg">
        Go to the shop
      </Button>
      {stack && (
        <pre>
          <code>{stack}</code>
        </pre>
      )}
    </main>
  );

  // A missing page keeps the usual top bar and footer. Other errors stay bare, in case those are what broke.
  return notFound ? (
    <>
      <Navbar />
      {page}
      <Footer />
      <CartDrawer />
    </>
  ) : (
    page
  );
}
