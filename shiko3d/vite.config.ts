import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import { imagetools } from "vite-imagetools";

export default defineConfig({
  // The folder the site is served from. Set by the GitHub Pages build, see react-router.config.ts.
  base: process.env.SITE_BASE || "/",
  // imagetools makes the smaller copies of the product photos (see app/data/photos.ts).
  plugins: [tailwindcss(), imagetools(), reactRouter()],
  resolve: {
    tsconfigPaths: true,
  },
});
