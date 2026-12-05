import Link from "next/link";

export function Brand() {
  return (
    <Link href="/" className="brand" aria-label="Skinstric home">
      <span className="brand-name">SKINSTRIC</span>
      <span className="brand-divider" />
      <span className="brand-caption">A.I. INTEGRATED</span>
    </Link>
  );
}
