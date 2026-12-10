"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import {
  getSavedAnalysis,
  type AnalysisSource,
  type DemographicSelections,
  type PhaseTwoResponse,
} from "@/lib/phase-two";
import { getSavedProfile, type Profile } from "@/lib/profile";

type AnalysisCategory =
  | "demographics"
  | "weather"
  | "cosmetic-concerns"
  | "skin-type-details";

type AnalysisDetail = Exclude<AnalysisCategory, "demographics">;
type AnalysisPosition = "top" | "left" | "right" | "bottom";

const ANALYSIS_DETAILS: Array<{
  id: AnalysisCategory;
  position: AnalysisPosition;
}> = [
  { id: "demographics", position: "top" },
  { id: "weather", position: "left" },
  { id: "cosmetic-concerns", position: "right" },
  { id: "skin-type-details", position: "bottom" },
];

const ANALYSIS_DETAIL_TITLES: Record<AnalysisCategory, string> = {
  demographics: "Demographics",
  weather: "Weather",
  "cosmetic-concerns": "Cosmetic concerns",
  "skin-type-details": "Skin type details",
};

const UNAVAILABLE_DETAILS: Record<AnalysisDetail, string> = {
  weather: "Weather data is not included in this saved analysis.",
  "cosmetic-concerns":
    "Cosmetic concern data is not included in this saved analysis.",
  "skin-type-details":
    "Skin type data is not included in this saved analysis.",
};

function formatSummaryValue(value: string) {
  return value.replace(/[_-]/g, " ").toUpperCase();
}

export function AnalysisResults() {
  const [profile, setProfile] = useState<Profile>({ name: "", location: "" });
  const [response, setResponse] = useState<PhaseTwoResponse | null>(null);
  const [selections, setSelections] = useState<DemographicSelections | null>(
    null,
  );
  const [source, setSource] = useState<AnalysisSource>("upload");
  const [showRequirements, setShowRequirements] = useState(true);
  const [activeDetail, setActiveDetail] = useState<AnalysisDetail | null>(null);
  const [isSummaryOpen, setIsSummaryOpen] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setProfile(getSavedProfile());
      const savedAnalysis = getSavedAnalysis();
      if (savedAnalysis) {
        setResponse(savedAnalysis.response);
        setSelections(savedAnalysis.selections);
        setSource(savedAnalysis.source ?? "upload");
      }
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  return (
    <main className="phase-page results-page">
      <SiteHeader context="analysis" />

      <div className="results-overview">
        <section className="results-info" aria-labelledby="results-title">
          <h1 id="results-title">A. I. Analysis</h1>
          <p className="results-intro">
            A. I. has estimated the following.
            <br />
            Fix estimated information if needed.
          </p>

          {showRequirements && (
            <section
              className="results-requirements"
              aria-labelledby="requirements-title"
            >
              <h2 id="requirements-title">
                You haven&apos;t met following requirements. Test results might
                be inaccurate.
              </h2>
              <ul>
                <li className="is-met">Neutral expression</li>
                <li className="is-met">Frontal pose</li>
                <li className="is-pending">Adequate lighting</li>
              </ul>
              <div className="results-requirements-footer">
                <button
                  type="button"
                  onClick={() => setShowRequirements(false)}
                >
                  OK
                </button>
              </div>
            </section>
          )}
        </section>

        {activeDetail ? (
          <section className="results-detail" aria-live="polite">
            <button
              type="button"
              className="results-detail-back"
              onClick={() => setActiveDetail(null)}
            >
              Back to overview
            </button>
            <h2>{ANALYSIS_DETAIL_TITLES[activeDetail]}</h2>

            <div className="results-detail-empty" role="status">
              <p>{UNAVAILABLE_DETAILS[activeDetail]}</p>
            </div>
          </section>
        ) : (
          <div className="results-matrix">
            <div className="results-matrix-frame results-matrix-frame-outer" />
            <div className="results-matrix-frame results-matrix-frame-middle" />
            <div className="results-matrix-frame results-matrix-frame-inner" />
            <div className="results-diamond-grid">
              {ANALYSIS_DETAILS.map(({ id, position }) => {
                const title = ANALYSIS_DETAIL_TITLES[id];
                const className = `results-diamond-option is-${position}`;
                const label = <span>{title}</span>;

                if (id === "demographics") {
                  return (
                    <Link
                      key={id}
                      href="/results/demographics"
                      className={className}
                      aria-label="View demographics"
                    >
                      {label}
                    </Link>
                  );
                }

                return (
                  <button
                    key={id}
                    type="button"
                    className={className}
                    aria-label={`View ${title.toLowerCase()}`}
                    onClick={() => setActiveDetail(id)}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <nav className="results-footer-nav" aria-label="Analysis navigation">
        <Link href="/analysis-method" className="results-footer-action">
          <span className="results-footer-diamond" aria-hidden="true">
            <span className="results-footer-arrow is-back" />
          </span>
          <span>Back</span>
        </Link>
        <button
          type="button"
          className="results-footer-action"
          onClick={() => setIsSummaryOpen(true)}
        >
          <span>Get summary</span>
          <span className="results-footer-diamond" aria-hidden="true">
            <span className="results-footer-arrow is-forward" />
          </span>
        </button>
      </nav>

      {isSummaryOpen && (
        <div
          className="results-summary-backdrop"
          onClick={(event) => {
            if (event.target === event.currentTarget) setIsSummaryOpen(false);
          }}
        >
          <section
            className="results-summary"
            role="dialog"
            aria-modal="true"
            aria-labelledby="results-summary-title"
            tabIndex={-1}
            onKeyDown={(event) => {
              if (event.key === "Escape") setIsSummaryOpen(false);
            }}
          >
            <header>
              <div>
                <p>Analysis summary</p>
                <h2 id="results-summary-title">Your profile</h2>
              </div>
              <button
                type="button"
                autoFocus
                onClick={() => setIsSummaryOpen(false)}
              >
                Close
              </button>
            </header>

            {response && selections ? (
              <dl>
                <div>
                  <dt>Name</dt>
                  <dd>{profile.name || "Not provided"}</dd>
                </div>
                <div>
                  <dt>Location</dt>
                  <dd>{profile.location || "Not provided"}</dd>
                </div>
                <div>
                  <dt>Image source</dt>
                  <dd>{source === "selfie" ? "Camera" : "Image upload"}</dd>
                </div>
                <div>
                  <dt>Race</dt>
                  <dd>{formatSummaryValue(selections.race)}</dd>
                </div>
                <div>
                  <dt>Age</dt>
                  <dd>{formatSummaryValue(selections.age)}</dd>
                </div>
                <div>
                  <dt>Gender</dt>
                  <dd>{formatSummaryValue(selections.gender)}</dd>
                </div>
              </dl>
            ) : (
              <div className="results-summary-empty">
                <p>No analysis results are saved on this device.</p>
                <Link href="/upload">Analyze an image</Link>
              </div>
            )}

            {response?.message && (
              <p className="results-response-message">{response.message}</p>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
