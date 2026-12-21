import { type RouteConfig, index, route } from "@react-router/dev/routes";

// Each route file is a thin wrapper; the actual pages live in app/pages/.
export default [
  index("routes/home.tsx"),
  route("about", "routes/about.tsx"),
] satisfies RouteConfig;
