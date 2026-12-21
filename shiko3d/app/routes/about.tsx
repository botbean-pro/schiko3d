import type { Route } from "./+types/about";
import { site } from "~/config/site";
import { AboutPage } from "~/pages/about/AboutPage";

export function meta({}: Route.MetaArgs) {
  return [{ title: `About | ${site.name}` }, { name: "description", content: site.description }];
}

export default function About() {
  return <AboutPage />;
}
