"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FiArrowUpRight } from "react-icons/fi";
import { Brand } from "@/components/brand";
import {
  DemographicCard,
  SidebarSummary,
} from "@/components/demographic-components";
import {
  getSavedAnalysis,
  saveAnalysis,
  type AnalysisSource,
  type DemographicGroup,
  type DemographicSelections,
  type PhaseTwoResponse,
} from "@/lib/phase-two";
import { getSavedProfile, type Profile } from "@/lib/profile";

export function AnalysisResults() {
  const [profile, setProfile] = useState<Profile>({ name: "", location: "" });
  const [response, setResponse] = useState<PhaseTwoResponse | null>(null);
  const [selections, setSelections] = useState<DemographicSelections | null>(
    null,
  );
  const [source, setSource] = useState<AnalysisSource>("upload");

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

  function selectCategory(group: DemographicGroup, category: string) {
    if (!response || !selections) return;

    const nextSelections = { ...selections, [group]: category };
    setSelections(nextSelections);
    saveAnalysis({ response, selections: nextSelections, source });
  }

  return (
    <main className="phase-page results-page">
      <header className="site-header phase-header">
        <Brand />
        <span className="phase-step">
          03 <span>/</span> Results
        </span>
      </header>

      <div className="phase-layout results-layout">
        <SidebarSummary
          profile={profile}
          selections={selections ?? undefined}
        />

        <section
          className="phase-workspace results-workspace"
          aria-labelledby="results-title"
        >
          <div className="phase-heading results-heading">
            <p className="phase-eyebrow">Analysis complete</p>
            <h1 id="results-title">Your results</h1>
            <p>
              Choose the result that best reflects you. Your selections update
              your profile summary.
            </p>
          </div>

          {response && selections ? (
            <div className="demographic-grid">
              {(["race", "age", "gender"] as const).map((group) => (
                <DemographicCard
                  key={group}
                  group={group}
                  scores={response.data[group]}
                  selected={selections[group]}
                  onSelect={(category) => selectCategory(group, category)}
                />
              ))}
            </div>
          ) : (
            <div className="results-empty" role="status">
              <p>No analysis results are saved on this device.</p>
              <Link href="/upload" className="phase-next">
                Upload an image
              </Link>
            </div>
          )}

          {response && (
            <p className="results-response-message" role="status">
              {response.message}
            </p>
          )}

          <nav className="phase-navigation" aria-label="Results navigation">
            <Link href="/analysis-method" className="phase-back">
              Back
            </Link>
            <Link href="/" className="phase-next">
              Finish
              <FiArrowUpRight aria-hidden="true" />
            </Link>
          </nav>
        </section>
      </div>
    </main>
  );
}
