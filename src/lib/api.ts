import type { Profile } from "@/lib/profile";

type ProfileResponse = {
  SUCCESS: string;
};

const PROFILE_API_URL =
  process.env.NEXT_PUBLIC_SKINSTRIC_API_URL ??
  "https://us-central1-api-skinstric-ai.cloudfunctions.net/skinstricPhaseOne";

export async function submitProfile(
  profile: Profile,
): Promise<ProfileResponse> {
  let response: Response;

  try {
    response = await fetch(PROFILE_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profile),
    });
  } catch {
    throw new Error(
      "Unable to reach Skinstric. Check your connection and try again.",
    );
  }

  const responseText = await response.text();
  let result: unknown;

  try {
    result = JSON.parse(responseText);
    console.log("Parsed response:", result);
  } catch {
    throw new Error(
      "Skinstric returned an unexpected response. Please try again.",
    );
  }

  if (!response.ok) {
    throw new Error(
      typeof result === "object" &&
        result !== null &&
        "message" in result &&
        typeof result.message === "string"
        ? result.message
        : "Your profile could not be submitted. Please try again.",
    );
  }

  if (
    typeof result !== "object" ||
    result === null ||
    !("SUCCESS" in result) ||
    typeof result.SUCCESS !== "string"
  ) {
    throw new Error(
      "Skinstric returned an unexpected response. Please try again. If the problem persists, contact support.",
    );
  }

  return { SUCCESS: result.SUCCESS };
}
