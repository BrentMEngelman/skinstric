import Link from "next/link";
import { FiArrowUpRight } from "react-icons/fi";
import { Brand } from "@/components/brand";

export default function AnalysisMethodPage() {
  return (
    <main className="phase-page method-page">
      <header className="site-header phase-header">
        <Brand />
        <span className="phase-step">
          02 <span>/</span> Choose an image method
        </span>
      </header>

      <section className="method-content" aria-labelledby="method-title">
        <p className="phase-eyebrow">Personalized analysis</p>
        <h1 id="method-title">How would you like to continue?</h1>
        <p className="method-description">
          Choose an image for your skin analysis.
        </p>

        <div className="method-options">
          <Link className="method-option" href="/upload">
            <span className="method-option-number">01</span>
            <span className="method-option-copy">
              <strong>Upload a file</strong>
              <span>Choose an existing image from your device.</span>
            </span>
            <FiArrowUpRight
              className="method-option-arrow"
              aria-hidden="true"
            />
          </Link>
          <Link className="method-option" href="/selfie">
            <span className="method-option-number">02</span>
            <span className="method-option-copy">
              <strong>Take a selfie</strong>
              <span>Use your device camera to capture an image.</span>
            </span>
            <FiArrowUpRight
              className="method-option-arrow"
              aria-hidden="true"
            />
          </Link>
        </div>

        <Link href="/introduction" className="phase-back">
          Back
        </Link>
      </section>
    </main>
  );
}
