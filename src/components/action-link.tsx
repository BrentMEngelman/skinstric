import Link from "next/link";
import type { ComponentProps } from "react";

type ActionLinkProps = ComponentProps<typeof Link>;

export function ActionLink({ className = "", ...props }: ActionLinkProps) {
  return <Link className={`action-link ${className}`.trim()} {...props} />;
}
