import {
  sortDemographicScores,
  type DemographicGroup,
  type DemographicScores,
} from "@/lib/phase-two";
import type { Profile } from "@/lib/profile";

const GROUP_TITLES: Record<DemographicGroup, string> = {
  race: "Race categories",
  age: "Age categories",
  gender: "Gender categories",
};

export function formatCategory(category: string) {
  return category.replace(/\b\p{L}/gu, (letter) => letter.toUpperCase());
}

type CategorySelectorProps = {
  group: DemographicGroup;
  scores: DemographicScores;
  selected: string;
  onSelect: (category: string) => void;
};

export function CategorySelector({
  group,
  scores,
  selected,
  onSelect,
}: CategorySelectorProps) {
  const sortedScores = sortDemographicScores(scores);

  return (
    <div
      className="category-selector"
      role="group"
      aria-label={GROUP_TITLES[group]}
    >
      {sortedScores.map(([category, score], index) => (
        <button
          className={`category-option${selected === category ? " is-selected" : ""}`}
          key={category}
          type="button"
          aria-pressed={selected === category}
          onClick={() => onSelect(category)}
        >
          <span className="category-option-name">
            {formatCategory(category)}
            {index === 0 && <span className="category-ai-label">AI</span>}
          </span>
          <span className="category-option-score">
            {(score * 100).toFixed(2)}%
          </span>
        </button>
      ))}
    </div>
  );
}

type DemographicCardProps = CategorySelectorProps;

export function DemographicCard(props: DemographicCardProps) {
  return (
    <section
      className="demographic-card"
      aria-labelledby={`${props.group}-heading`}
    >
      <header className="demographic-card-header">
        <h2 id={`${props.group}-heading`}>{GROUP_TITLES[props.group]}</h2>
        <span>AI estimate</span>
      </header>
      <CategorySelector {...props} />
    </section>
  );
}

type SidebarSummaryProps = {
  profile: Profile;
  selections?: Partial<Record<DemographicGroup, string>>;
};

export function SidebarSummary({
  profile,
  selections = {},
}: SidebarSummaryProps) {
  return (
    <aside className="sidebar-summary" aria-label="Profile summary">
      <p className="phase-eyebrow">Your profile</p>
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
          <dt>Actual race</dt>
          <dd>
            {selections.race ? formatCategory(selections.race) : "Not analyzed"}
          </dd>
        </div>
        <div>
          <dt>Actual age</dt>
          <dd>
            {selections.age ? formatCategory(selections.age) : "Not analyzed"}
          </dd>
        </div>
        <div>
          <dt>Actual gender</dt>
          <dd>
            {selections.gender
              ? formatCategory(selections.gender)
              : "Not analyzed"}
          </dd>
        </div>
      </dl>
    </aside>
  );
}
