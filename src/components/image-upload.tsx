"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { FiArrowUpRight, FiImage, FiTrash2 } from "react-icons/fi";
import { Brand } from "@/components/brand";
import { SidebarSummary } from "@/components/demographic-components";
import {
  analyzeImage,
  imageToBase64,
  saveAnalysis,
  sortDemographicScores,
  type DemographicGroup,
} from "@/lib/phase-two";
import { getSavedProfile, type Profile } from "@/lib/profile";

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

export function ImageUpload() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [profile, setProfile] = useState<Profile>({ name: "", location: "" });
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setProfile(getSavedProfile());
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function chooseFile(event: ChangeEvent<HTMLInputElement>) {
    const nextFile = event.target.files?.[0];
    event.target.value = "";
    setError("");
    if (!nextFile) return;

    if (!nextFile.type.startsWith("image/")) {
      setError("Choose an image file to continue.");
      return;
    }
    if (nextFile.size > MAX_IMAGE_SIZE) {
      setError("Choose an image smaller than 10 MB.");
      return;
    }

    setFile(nextFile);
    setPreviewUrl(URL.createObjectURL(nextFile));
  }

  function removeImage() {
    setFile(null);
    setPreviewUrl("");
    setError("");
  }

  async function submitImage() {
    if (!file) return;

    setIsSubmitting(true);
    setError("");
    try {
      const base64Image = await imageToBase64(file);
      const response = await analyzeImage(base64Image);
      console.info("Phase Two API response:", response);

      const groups: DemographicGroup[] = ["race", "age", "gender"];
      const selections = Object.fromEntries(
        groups.map((group) => [
          group,
          sortDemographicScores(response.data[group])[0][0],
        ]),
      ) as Record<DemographicGroup, string>;

      saveAnalysis({ response, selections, source: "upload" });
      router.push("/results");
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "The image could not be analyzed. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="phase-page">
      <header className="site-header phase-header">
        <Brand />
        <span className="phase-step">
          02 <span>/</span> Image analysis
        </span>
      </header>

      <div className="phase-layout">
        <SidebarSummary profile={profile} />
        <section className="phase-workspace" aria-labelledby="upload-title">
          <div className="phase-heading">
            <p className="phase-eyebrow">Skin analysis</p>
            <h1 id="upload-title">Upload your image</h1>
            <p>
              Select a clear, front-facing image for your personalized analysis.
            </p>
          </div>

          <div className={`upload-stage${previewUrl ? " has-preview" : ""}`}>
            {previewUrl ? (
              <>
                <div className="upload-preview">
                  <Image
                    src={previewUrl}
                    alt="Selected image preview"
                    fill
                    unoptimized
                    sizes="(max-width: 760px) 90vw, 560px"
                  />
                </div>
                <div className="upload-file-actions">
                  <span>{file?.name}</span>
                  <div>
                    <label className="upload-replace" htmlFor="image-file">
                      Replace image
                    </label>
                    <button
                      className="upload-remove"
                      type="button"
                      onClick={removeImage}
                    >
                      <FiTrash2 aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <label className="upload-empty" htmlFor="image-file">
                <span className="upload-icon">
                  <FiImage aria-hidden="true" />
                </span>
                <span className="upload-empty-title">Choose an image</span>
                <span className="upload-empty-description">
                  JPG, PNG, or WebP up to 10 MB
                </span>
                <span className="upload-browse">Browse files</span>
              </label>
            )}
            <input
              ref={inputRef}
              className="sr-only"
              id="image-file"
              name="image"
              type="file"
              accept="image/*"
              onChange={chooseFile}
            />
          </div>

          {error && (
            <p className="phase-error" role="alert">
              {error}
            </p>
          )}

          <nav
            className="phase-navigation"
            aria-label="Image analysis navigation"
          >
            <Link href="/introduction" className="phase-back">
              Back
            </Link>
            <button
              className="phase-next"
              type="button"
              disabled={!file || isSubmitting}
              onClick={submitImage}
            >
              {isSubmitting ? "Analyzing..." : "Next"}
              <FiArrowUpRight aria-hidden="true" />
            </button>
          </nav>
        </section>
      </div>
    </main>
  );
}
