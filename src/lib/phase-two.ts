export type DemographicGroup = "race" | "age" | "gender";

export type DemographicScores = Record<string, number>;

export type PhaseTwoResponse = {
  message: string;
  data: Record<DemographicGroup, DemographicScores>;
};

export type DemographicSelections = Record<DemographicGroup, string>;
export type AnalysisSource = "upload" | "selfie";

export type SavedAnalysis = {
  response: PhaseTwoResponse;
  selections: DemographicSelections;
  source?: AnalysisSource;
};

const PHASE_TWO_API_URL =
  "https://us-central1-api-skinstric-ai.cloudfunctions.net/skinstricPhaseTwo";
const ANALYSIS_STORAGE_KEY = "skinstric-analysis";
const DEMOGRAPHIC_GROUPS: DemographicGroup[] = ["race", "age", "gender"];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isDemographicScores(value: unknown): value is DemographicScores {
  return (
    isRecord(value) &&
    Object.values(value).length > 0 &&
    Object.values(value).every(
      (score) => typeof score === "number" && Number.isFinite(score),
    )
  );
}

export function isPhaseTwoResponse(value: unknown): value is PhaseTwoResponse {
  if (
    !isRecord(value) ||
    typeof value.message !== "string" ||
    !isRecord(value.data)
  ) {
    return false;
  }

  const data = value.data;
  return DEMOGRAPHIC_GROUPS.every((group) => isDemographicScores(data[group]));
}

export function sortDemographicScores(scores: DemographicScores) {
  return Object.entries(scores).sort(
    ([, scoreA], [, scoreB]) => scoreB - scoreA,
  );
}

export function imageToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        reject(new Error("The selected image could not be read."));
        return;
      }

      const base64 = reader.result.split(",", 2)[1];
      if (!base64) {
        reject(new Error("The selected image could not be converted."));
        return;
      }

      resolve(base64);
    };
    reader.onerror = () =>
      reject(new Error("The selected image could not be read."));
    reader.readAsDataURL(file);
  });
}

export async function analyzeImage(image: string): Promise<PhaseTwoResponse> {
  let response: Response;

  try {
    response = await fetch(PHASE_TWO_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ image }),
    });
  } catch {
    throw new Error(
      "Unable to reach Skinstric. Check your connection and try again.",
    );
  }

  let result: unknown;
  try {
    result = await response.json();
  } catch {
    throw new Error(
      "Skinstric returned an unexpected response. Please try again.",
    );
  }

  if (!response.ok) {
    throw new Error(
      isRecord(result) && typeof result.message === "string"
        ? result.message
        : "Your image could not be analyzed. Please try again.",
    );
  }

  if (!isPhaseTwoResponse(result)) {
    throw new Error("Skinstric returned incomplete demographic results.");
  }

  return result;
}

export function saveAnalysis(analysis: SavedAnalysis) {
  try {
    localStorage.setItem(ANALYSIS_STORAGE_KEY, JSON.stringify(analysis));
  } catch {
    throw new Error("Your analysis could not be saved on this device.");
  }
}

export function getSavedAnalysis(): SavedAnalysis | null {
  try {
    const stored = localStorage.getItem(ANALYSIS_STORAGE_KEY);
    if (!stored) return null;

    const parsed: unknown = JSON.parse(stored);
    if (
      !isRecord(parsed) ||
      !isPhaseTwoResponse(parsed.response) ||
      !isRecord(parsed.selections)
    ) {
      return null;
    }

    const selections = {} as DemographicSelections;
    for (const group of DEMOGRAPHIC_GROUPS) {
      const selected = parsed.selections[group];
      if (
        typeof selected !== "string" ||
        !(selected in parsed.response.data[group])
      ) {
        return null;
      }
      selections[group] = selected;
    }

    return {
      response: parsed.response,
      selections,
      source: parsed.source === "selfie" ? "selfie" : "upload",
    };
  } catch {
    return null;
  }
}
