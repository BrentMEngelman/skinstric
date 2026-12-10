"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatCategory } from "@/components/demographic-components";
import { SiteHeader } from "@/components/site-header";
import {
  getSavedAnalysis,
  saveAnalysis,
  sortDemographicScores,
  type DemographicGroup,
  type SavedAnalysis,
} from "@/lib/phase-two";

const DEMOGRAPHIC_DIMENSIONS: Array<{
  group: DemographicGroup;
  label: string;
}> = [
  { group: "race", label: "Race" },
  { group: "age", label: "Age" },
  { group: "gender", label: "Sex" },
];

function formatConfidence(score: number) {
  return `${Math.round(score * 100)}%`;
}

export function DemographicsAnalysis() {
  const [analysis, setAnalysis] = useState<SavedAnalysis | null>(null);
  const [activeGroup, setActiveGroup] = useState<DemographicGroup>("race");
  const [isLoading, setIsLoading] = useState(true);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setAnalysis(getSavedAnalysis());
      setIsLoading(false);
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  const scores = analysis?.response.data[activeGroup] ?? {};
  const sortedScores = sortDemographicScores(scores);
  const selectedCategory =
    analysis?.selections[activeGroup] ?? sortedScores[0]?.[0] ?? "";
  const selectedScore = scores[selectedCategory] ?? 0;
  const confidence = Math.round(selectedScore * 100);
  const gaugeProgress = Math.min(100, Math.max(0, confidence));
  const activeLabel =
    DEMOGRAPHIC_DIMENSIONS.find(({ group }) => group === activeGroup)?.label ??
    "Race";

  function selectCategory(category: string) {
    if (!analysis) return;

    const nextAnalysis: SavedAnalysis = {
      ...analysis,
      selections: {
        ...analysis.selections,
        [activeGroup]: category,
      },
    };

    try {
      saveAnalysis(nextAnalysis);
      setAnalysis(nextAnalysis);
      setSaveError("");
    } catch (error) {
      setSaveError(
        error instanceof Error
          ? error.message
          : "Your selection could not be saved. Please try again.",
      );
    }
  }

  return (
    <main className="phase-page demographics-page">
      <SiteHeader context="analysis" />

      <div className="demographics-shell">
        <header className="demographics-heading">
          <p>A. I. Analysis</p>
          <h1>Demographics</h1>
          <p>Predicted race &amp; age</p>
        </header>

        {isLoading ? (
          <p className="demographics-empty" role="status">
            Loading saved analysis...
          </p>
        ) : analysis ? (
          <div className="demographics-workspace">
            <section
              className="demographics-dimensions"
              aria-label="Demographic dimensions"
            >
              {DEMOGRAPHIC_DIMENSIONS.map(({ group, label }) => {
                const value = analysis.selections[group];
                return (
                  <button
                    key={group}
                    type="button"
                    className={`demographics-dimension${activeGroup === group ? " is-active" : ""}`}
                    aria-pressed={activeGroup === group}
                    onClick={() => setActiveGroup(group)}
                  >
                    <span className="demographics-dimension-value">
                      {formatCategory(value)}
                    </span>
                    <span className="demographics-dimension-label">
                      {label}
                    </span>
                  </button>
                );
              })}
            </section>

            <section
              className="demographics-confidence"
              aria-label="Demographic confidence"
            >
              <p>A. I. Confidence</p>
              <div
                className="demographics-gauge"
                role="progressbar"
                aria-label={`${activeLabel} confidence`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={gaugeProgress}
                style={{
                  background: `conic-gradient(from -90deg, #111 ${gaugeProgress}%, #d1d5db ${gaugeProgress}% 100%)`,
                }}
              >
                <div className="demographics-gauge-center">
                  <span>{confidence}</span>
                  <sup>%</sup>
                </div>
              </div>
            </section>

            <section
              className="demographics-breakdown"
              aria-label={`${activeLabel} confidence breakdown`}
            >
              <div className="demographics-breakdown-header">
                <span>{activeLabel}</span>
                <span>A. I. Confidence</span>
              </div>
              <div className="demographics-breakdown-rows">
                {sortedScores.map(([category, score]) => (
                  <button
                    key={category}
                    type="button"
                    className={`demographics-breakdown-row${selectedCategory === category ? " is-selected" : ""}`}
                    aria-pressed={selectedCategory === category}
                    onClick={() => selectCategory(category)}
                  >
                    <span
                      className="demographics-row-diamond"
                      aria-hidden="true"
                    />
                    <span className="demographics-row-category">
                      {formatCategory(category)}
                    </span>
                    <span className="demographics-row-confidence">
                      {formatConfidence(score)}
                    </span>
                  </button>
                ))}
              </div>
            </section>
          </div>
        ) : (
          <div className="demographics-empty" role="status">
            <p>No demographic results are saved on this device.</p>
            <Link href="/upload">Analyze an image</Link>
          </div>
        )}

        {saveError && (
          <p className="demographics-save-error" role="alert">
            {saveError}
          </p>
        )}
      </div>

      <nav className="results-footer-nav" aria-label="Demographics navigation">
        <Link href="/results" className="results-footer-action">
          <span className="results-footer-diamond" aria-hidden="true">
            <span className="results-footer-arrow is-back" />
          </span>
          <span>Back</span>
        </Link>
      </nav>
    </main>
  );
}
