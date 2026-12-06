"use client";

import Link from "next/link";
import { ActionLink } from "@/components/action-link";

export default function Home() {
  
  return (
    <main className="landing-page" >
      <header className="site-header">
        <Link href="/" className="reference-brand">
          SKINSTRIC
        </Link>
      </header>

      <section className="hero" aria-labelledby="hero-title">
        <h1 id="hero-title" data-reveal>
          <span>Sophisticated</span>
          <span>Skincare</span>
        </h1>

        <button className="clinical-button" type="button" disabled data-reveal>
          <span className="diamond-button" aria-hidden="true">
            <i />
          </span>
          <span>Clinical Research</span>
        </button>

        <ActionLink href="/introduction" className="begin-link" data-reveal>
          <span>Let&apos;s Begin</span>
          <span className="diamond-button" aria-hidden="true">
            <i />
          </span>
        </ActionLink>

        <ActionLink
          href="/introduction"
          className="experience-link"
          data-reveal
        >
          Enter experience
        </ActionLink>
      </section>

      <footer className="landing-footer">
        <p>
          <strong>Premium Custom Skincare For</strong>
          <strong>Faces With Sophisticated Needs</strong>
        </p>
        <p>
          Proprietary Algorithms For
          <br />
          Effective Formula Design
        </p>
        <p>
          Complete Control over
          <br />
          Skincare ingredients
        </p>
        <p>
          Expert clinical
          <br />
          diagnostics + guidance
        </p>
        <p>
          Fully Customizable
          <br />
          from Scratch
        </p>
        <p>
          FDA / TGA Approved
          <br />
          Compound Pharmacies
        </p>
      </footer>
    </main>
  );
}
