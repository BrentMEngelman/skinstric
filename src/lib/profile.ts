export type Profile = {
  name: string;
  location: string;
};

const PROFILE_STORAGE_KEY = "skinstric-profile";

export function getSavedProfile(): Profile {
  try {
    const savedProfile = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!savedProfile) return { name: "", location: "" };

    const parsed: unknown = JSON.parse(savedProfile);
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      "name" in parsed &&
      "location" in parsed &&
      typeof parsed.name === "string" &&
      typeof parsed.location === "string"
    ) {
      return { name: parsed.name, location: parsed.location };
    }
  } catch (error) {
    console.error("Unable to read the saved Skinstric profile.", error);
  }

  return { name: "", location: "" };
}

export function saveProfile(profile: Profile) {
  try {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch (error) {
    console.error("Unable to save the Skinstric profile.", error);
    throw new Error("Your profile could not be saved on this device.");
  }
}
