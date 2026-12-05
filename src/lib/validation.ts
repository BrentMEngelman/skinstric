import type { Profile } from "@/lib/profile";

export type ProfileErrors = Partial<Record<keyof Profile, string>>;

const validWords = /^[\p{L}]+(?:[ '-][\p{L}]+)*$/u;

function validateText(value: string, label: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return `${label} is required.`;
  if (trimmed.length > 80) return `${label} must be 80 characters or fewer.`;
  if (!validWords.test(trimmed)) {
    return `${label} can only include letters, spaces, apostrophes, or hyphens.`;
  }
  return undefined;
}

export function validateProfile(profile: Profile): ProfileErrors {
  const nameError = validateText(profile.name, "Name");
  const locationError = validateText(profile.location, "Location");

  return {
    ...(nameError ? { name: nameError } : {}),
    ...(locationError ? { location: locationError } : {}),
  };
}
