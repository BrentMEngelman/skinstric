"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { FiArrowUpRight } from "react-icons/fi";
import { gsap } from "gsap";
import { Brand } from "@/components/brand";
import { ActionLink } from "@/components/action-link";

export default function Home() {
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const context = gsap.context(() => {
      gsap.from("[data-reveal]", {
        y: 24,
        opacity: 0,
        duration: 0.9,
        stagger: 0.12,
        ease: "power3.out",
      });
      gsap.from(".orbit", {
        scale: 0.94,
        opacity: 0,
        duration: 1.4,
        ease: "power2.out",
      });
    }, heroRef);

    return () => context.revert();
  }, []);

  return (
    <main className="landing-page" ref={heroRef}>
      <header className="site-header">
        <Brand />
        <div className="header-note">
          <span className="status-dot" />
          <span>PERSONALIZED SKINCARE, REIMAGINED</span>
        </div>
      </header>

      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow" data-reveal>
            A NEW STANDARD IN SKIN HEALTH
          </p>
          <h1 id="hero-title" data-reveal>
            Sophisticated
            <br />
            <span>Skincare</span>
          </h1>
          <p className="hero-description" data-reveal>
            Your skin is singular. Your care should be, too.
            <br className="desktop-break" /> Discover a routine made entirely
            for you.
          </p>
          <ActionLink href="/introduction" className="hero-cta" data-reveal>
            Enter Experience
            <FiArrowUpRight aria-hidden="true" />
          </ActionLink>
        </div>

        <div className="orbit" aria-hidden="true">
          <div className="orbit-ring orbit-ring-outer" />
          <div className="orbit-ring orbit-ring-middle" />
          <div className="orbit-ring orbit-ring-inner" />
          <div className="orbit-center">
            <span>SKIN</span>
            <span>STRIC</span>
          </div>
          <span className="orbit-caption orbit-caption-top">01 / PERSONAL</span>
          <span className="orbit-caption orbit-caption-bottom">
            SCIENCE MEETS SELF
          </span>
        </div>

        <div className="hero-index" aria-hidden="true">
          <span>01</span>
          <span className="index-line" />
          <span>06</span>
        </div>
      </section>

      <footer className="landing-footer">
        <span>PREMIUM CUSTOM SKINCARE</span>
        <span className="footer-divider" />
        <span>CLINICAL INSIGHT. PERSONAL RESULTS.</span>
        <Link href="/introduction" className="footer-link">
          BEGIN YOUR PROFILE <FiArrowUpRight aria-hidden="true" />
        </Link>
      </footer>
    </main>
  );
}
