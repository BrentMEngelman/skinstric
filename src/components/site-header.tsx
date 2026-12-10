import Image from "next/image";
import Link from "next/link";
import Intro from "../assets/Intro.svg";

type SiteHeaderProps = {
  reveal?: boolean;
};

export function SiteHeader({ reveal = false }: SiteHeaderProps) {
  return (
    <header
      className="site-header"
      data-selfie-reveal={reveal ? "" : undefined}
    >
      <div className="site-header-brand">
        <Link href="/" className="reference-brand">
          SKINSTRIC
        </Link>
        <Image
          className="site-header-intro"
          src={Intro}
          alt="Introduction"
          width={63}
          height={19}
          unoptimized
        />
      </div>
      <button className="code__btn" type="button">
        ENTER CODE
      </button>
    </header>
  );
}
