import Image from "next/image";
import Link from "next/link";
import Intro from "../assets/Intro.svg";

type SiteHeaderProps = {
  reveal?: boolean;
  context?: "analysis";
};

export function SiteHeader({
  reveal = false,
  context,
}: SiteHeaderProps) {
  return (
    <header
      className="site-header"
      data-selfie-reveal={reveal ? "" : undefined}
    >
      <div className="site-header-brand">
        <Link href="/" className="reference-brand">
          SKINSTRIC
        </Link>
        {context === "analysis" ? (
          <span className="site-header-context" aria-label="Analysis">
            <span aria-hidden="true">[</span>
            <span>Analysis</span>
            <span aria-hidden="true">]</span>
          </span>
        ) : (
          <Image
            className="site-header-intro"
            src={Intro}
            alt="Introduction"
            width={63}
            height={19}
            unoptimized
          />
        )}
      </div>
      <button className="code__btn" type="button">
        ENTER CODE
      </button>
    </header>
  );
}
