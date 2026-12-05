"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { FiArrowLeft, FiCheck } from "react-icons/fi";
import { ActionButton } from "@/components/action-button";
import { TextField } from "@/components/text-field";
import { submitProfile } from "@/lib/api";
import { getSavedProfile, saveProfile, type Profile } from "@/lib/profile";
import { validateProfile, type ProfileErrors } from "@/lib/validation";

export function ProfileForm() {
  const [profile, setProfile] = useState<Profile>({ name: "", location: "" });
  const [errors, setErrors] = useState<ProfileErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setProfile(getSavedProfile());
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  function updateField(field: keyof Profile, value: string) {
    setProfile((current) => ({ ...current, [field]: value }));
    setMessage("");
    setIsComplete(false);
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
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

  return (
    <section className="profile-layout" aria-labelledby="profile-title">
      <div className="profile-intro">
        <p className="eyebrow">INTRODUCTION · STEP 01</p>
        <h1 id="profile-title">
          To begin,
          <br />
          <span>tell us about yourself.</span>
        </h1>
        <p className="profile-description">
          A few details help us make your experience feel a little more like
          yours.
        </p>
        <div className="profile-marker" aria-hidden="true">
          <span>01</span>
          <span className="marker-line" />
          <span>02</span>
        </div>
      </div>

      <form className="profile-form" onSubmit={handleSubmit} noValidate>
        <div className="form-heading">
          <span>YOUR PROFILE</span>
          <span>01 / 02</span>
        </div>
        <div className="fields">
          <TextField
            label="Name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Your name"
            value={profile.name}
            onChange={(event) => updateField("name", event.target.value)}
            error={errors.name}
          />
          <TextField
            label="Location"
            name="location"
            type="text"
            autoComplete="address-level2"
            placeholder="City, country"
            value={profile.location}
            onChange={(event) => updateField("location", event.target.value)}
            error={errors.location}
          />
        </div>

        <p className="form-hint">
          Your details are kept on this device and used only to tailor your
          experience.
        </p>

        {message && (
          <p
            className={`form-message${isComplete ? " form-message-success" : ""}`}
            role={isComplete ? "status" : "alert"}
          >
            {isComplete && <FiCheck aria-hidden="true" />}
            {message}
          </p>
        )}

        <div className="form-actions">
          <Link href="/" className="back-button">
            <FiArrowLeft aria-hidden="true" />
            Back
          </Link>
          <ActionButton type="submit" loading={isSubmitting}>
            Proceed
          </ActionButton>
        </div>
      </form>
    </section>
  );
}
