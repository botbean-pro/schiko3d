import { Link } from "react-router";
import { radii } from "~/config/theme";
import { Squircle, type SquircleProps } from "~/components/Squircle/Squircle";
import "./Button.css";

export type ButtonVariant = "solid" | "soft" | "white" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

export type ButtonProps = Omit<SquircleProps, "as" | "size"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Page inside the site: renders a router Link. */
  to?: string;
  /** With `to`: takes the current page's place in the history, so "back" skips it. */
  replace?: boolean;
  /** Outside link: renders a plain <a>. */
  href?: string;
};

/** Capsule button with G3 ends. Renders a Link, an <a> or a <button> depending on the props. */
export function Button({
  variant = "soft",
  size = "md",
  to,
  href,
  type,
  radius = radii.pill,
  className,
  ...rest
}: ButtonProps) {
  const as = to ? Link : href ? "a" : "button";
  return (
    <Squircle
      as={as}
      to={to}
      href={href}
      type={as === "button" ? (type ?? "button") : undefined}
      radius={radius}
      className={`btn btn--${variant} btn--${size}${className ? ` ${className}` : ""}`}
      {...rest}
    />
  );
}
