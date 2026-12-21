import type { Route } from "./+types/home";
import { site } from "~/config/site";
import { HomePage } from "~/pages/home/HomePage";

export function meta({}: Route.MetaArgs) {
  return [{ title: site.name }, { name: "description", content: site.description }];
}

export default function Home() {
  return <HomePage />;
}
