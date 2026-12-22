import { mkdir, readdir, rename, rm } from "node:fs/promises";
import path from "node:path";
import type { Config } from "@react-router/dev/config";

/**
 * Normally the site runs on its own Node server. GitHub Pages only serves plain
 * files, from a folder named after the repo, so its build (`npm run build:pages`)
 * sets SITE_BASE to that folder and writes every page out as HTML instead.
 */
const base = process.env.SITE_BASE;

export default {
  ssr: !base,
  prerender: Boolean(base),
  basename: base ?? "/",
  async buildEnd({ reactRouterConfig }) {
    if (base) await arrangeForGitHubPages(path.join(reactRouterConfig.buildDirectory, "client"), base);
  },
} satisfies Config;

/**
 * Puts the pages where GitHub Pages looks for them. React Router writes them to
 * <base>/about/index.html, but GitHub serves /about from about.html. The page
 * React Router made for unknown addresses becomes 404.html.
 */
async function arrangeForGitHubPages(client: string, base: string) {
  const pages = path.join(client, base);
  await rename(path.join(client, "index.html"), path.join(client, "404.html"));
  for (const file of await readdir(pages, { recursive: true })) {
    if (path.basename(file) !== "index.html") continue;
    const page = path.dirname(file); // "." is the home page
    const target = path.join(client, page === "." ? "index.html" : `${page}.html`);
    await mkdir(path.dirname(target), { recursive: true });
    await rename(path.join(pages, file), target);
  }
  await rm(pages, { recursive: true });
}
