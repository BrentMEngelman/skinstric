import Link from "next/link";
import type { MouseEventHandler } from "react";

export interface BackActionProps {
  href: string;
  label?: string;
  className?: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
}

export function BackAction({
  href,
  label = "Back",
  className = "",
  onClick,
}: BackActionProps) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`results-footer-action${className ? ` ${className}` : ""}`}
    >
      <span className="results-footer-diamond" aria-hidden="true">
        <span className="results-footer-arrow is-back" />
      </span>
      <span>{label}</span>
    </Link>
  );
}