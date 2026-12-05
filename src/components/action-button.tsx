"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { FiArrowRight } from "react-icons/fi";

type ActionButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  loading?: boolean;
};

export function ActionButton({
  children,
  className = "",
  loading = false,
  ...props
}: ActionButtonProps) {
  return (
    <button
      className={`action-button ${className}`.trim()}
      disabled={loading || props.disabled}
      {...props}
    >
      <span>{loading ? "Submitting..." : children}</span>
      <FiArrowRight aria-hidden="true" />
    </button>
  );
}
