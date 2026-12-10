import { BackAction } from "./backaction";

export interface ResultsFooterNavProps {
  onOpenSummary: () => void;
  backHref?: string;
}

export function ResultsFooterNav({
  onOpenSummary,
  backHref = "/analysis-method",
}: ResultsFooterNavProps) {
  return (
    <nav className="results-footer-nav" aria-label="Analysis navigation">
      <BackAction href={backHref} />
      <button
        type="button"
        className="results-footer-action"
        onClick={onOpenSummary}
      >
        <span>Get summary</span>
        <span className="results-footer-diamond" aria-hidden="true">
          <span className="results-footer-arrow is-forward" />
        </span>
      </button>
    </nav>
  );
}
