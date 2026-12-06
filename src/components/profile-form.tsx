"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { FiCheck } from "react-icons/fi";
import { submitProfile } from "@/lib/api";
import { getSavedProfile, saveProfile, type Profile } from "@/lib/profile";
import { validateProfile, type ProfileErrors } from "@/lib/validation";

export function ProfileForm() {
  const [profile, setProfile] = useState<Profile>({ name: "", location: "" });
  const [errors, setErrors] = useState<ProfileErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [isComplete, setIsComplete] = useState(false);
  const [step, setStep] = useState<"name" | "location">("name");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setProfile(getSavedProfile());
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    inputRef.current?.focus();
  }, [step]);

  function updateField(field: keyof Profile, value: string) {
    setProfile((current) => ({ ...current, [field]: value }));
    setMessage("");
    setIsComplete(false);
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (step === "name") {
      const nameError = validateProfile({ ...profile, location: "Valid" }).name;
      setErrors(nameError ? { name: nameError } : {});
      setMessage("");
      if (nameError) return;
      setStep("location");
      return;
    }

    const nextErrors = validateProfile(profile);
    setErrors(nextErrors);
    setMessage("");
    setIsComplete(false);
    if (Object.keys(nextErrors).length > 0) return;

    const normalizedProfile = {
      name: profile.name.trim().replace(/\s+/g, " "),
      location: profile.location.trim().replace(/\s+/g, " "),
    };

    setIsSubmitting(true);
    try {
      saveProfile(normalizedProfile);
      setProfile(normalizedProfile);
      const result = await submitProfile(normalizedProfile);
      setMessage(result.SUCCESS);
      setIsComplete(true);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "We couldn't submit your profile. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleBack() {
    if (step === "location") {
      setStep("name");
      setMessage("");
      setErrors({});
      setIsComplete(false);
    }
  }

  const isNameStep = step === "name";
  const currentError = isNameStep ? errors.name : errors.location;

  return (
    <section className="profile-layout" aria-labelledby="profile-title">
      <h1 id="profile-title" className="profile-title">
        To start analysis
      </h1>

      <div className="profile-orbits" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>

      <form className="reference-profile-form" onSubmit={handleSubmit} noValidate>
        <p className="profile-cue">
          {isNameStep ? "Click to type" : "Where are you located?"}
        </p>
        <label htmlFor="profile-value" className="sr-only">
          {isNameStep ? "Name" : "Location"}
        </label>
        <input
          ref={inputRef}
          id="profile-value"
          name={step}
          type="text"
          autoComplete={isNameStep ? "name" : "address-level2"}
          aria-invalid={Boolean(currentError)}
          aria-describedby={currentError ? "profile-error" : undefined}
          placeholder={isNameStep ? "Introduce yourself" : "Enter your location"}
          value={isNameStep ? profile.name : profile.location}
          onChange={(event) =>
            updateField(isNameStep ? "name" : "location", event.target.value)
          }
          disabled={isSubmitting || isComplete}
        />
        {currentError && (
          <p className="profile-error" id="profile-error" role="alert">
            {currentError}
          </p>
        )}
        {message && (
          <p
            className={`profile-message${isComplete ? " profile-message-success" : ""}`}
            role={isComplete ? "status" : "alert"}
          >
            {isComplete && <FiCheck aria-hidden="true" />}
            {message}
          </p>
        )}
        {!isComplete && (
          <button className="profile-proceed" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Submitting" : "Proceed"}
          </button>
        )}
      </form>

      {step === "name" ? (
        <Link href="/" className="reference-back">
          <span className="reference-diamond" aria-hidden="true">
            <i />
          </span>
          <span>Back</span>
        </Link>
      ) : (
        <button type="button" className="reference-back" onClick={handleBack}>
          <span className="reference-diamond" aria-hidden="true">
            <i />
          </span>
          <span>Back</span>
        </button>
      )}
    </section>
  );
}
