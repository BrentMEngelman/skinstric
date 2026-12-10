"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { SiteHeader } from "@/components/site-header";
import iconLeft from "../assets/buttin-icon-left.svg";
import iconRight from "../assets/buttin-icon-right.svg";

export default function Home() {
  const [hoverSide, setHoverSide] = useState<"left" | "right" | null>(null);

  return (
    <main className="landing-page">
      <SiteHeader />

      <section
        className={`hero${hoverSide ? ` hero-hover-${hoverSide}` : ""}`}
        aria-labelledby="hero-title"
      >
        <svg
          className="reference-lines"
          viewBox="0 0 1000 500"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path className="reference-line-left" d="M 20 0 L 260 250 L 20 500" />
          <path
            className="reference-line-right"
            d="M 980 0 L 740 250 L 980 500"
          />
        </svg>

        <h1
          id="hero-title"
          className={
            hoverSide === "left"
              ? "moveright"
              : hoverSide === "right"
                ? "moveleft"
                : undefined
          }
          data-reveal
        >
          <span>Sophisticated</span>
          <span>skincare</span>
        </h1>

        <Link
          href="/introduction"
          className="hero-control hero-control-discover"
          onMouseEnter={() => setHoverSide("left")}
          onMouseLeave={() => setHoverSide(null)}
          onFocus={() => setHoverSide("left")}
          onBlur={() => setHoverSide(null)}
        >
          <Image
            className="hero-control-icon"
            src={iconLeft}
            alt=""
            width={44}
            height={44}
            aria-hidden="true"
          />
          <span>DISCOVER A.I</span>
        </Link>

        <Link
          href="/introduction"
          className="hero-control hero-control-take-test"
          onMouseEnter={() => setHoverSide("right")}
          onMouseLeave={() => setHoverSide(null)}
          onFocus={() => setHoverSide("right")}
          onBlur={() => setHoverSide(null)}
        >
          <span>TAKE TEST</span>
          <Image
            className="hero-control-icon"
            src={iconRight}
            alt=""
            width={44}
            height={44}
            aria-hidden="true"
          />
        </Link>

        <p className="landing-description">
          SKINSTRIC DEVELOPED AN A.I. THAT CREATES A HIGHLY-PERSONALISED ROUTINE
          TAILORED TO WHAT YOUR SKIN NEEDS.
        </p>
      </section>
    </main>
  );
}
