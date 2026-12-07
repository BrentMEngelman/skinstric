"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { FiArrowUpRight, FiCamera, FiRefreshCw } from "react-icons/fi";
import { Brand } from "@/components/brand";
import { SidebarSummary } from "@/components/demographic-components";
import {
  analyzeImage,
  saveAnalysis,
  sortDemographicScores,
  type DemographicGroup,
} from "@/lib/phase-two";
import { getSavedProfile, type Profile } from "@/lib/profile";

function cameraErrorMessage(error: unknown) {
  if (error instanceof DOMException) {
    if (
      error.name === "NotAllowedError" ||
      error.name === "PermissionDeniedError"
    ) {
      return "Camera access was denied. Allow camera access in your browser settings, then try again.";
    }
    if (
      error.name === "NotFoundError" ||
      error.name === "DevicesNotFoundError"
    ) {
      return "No camera was found. Connect a camera or choose an image file instead.";
    }
    if (error.name === "NotReadableError" || error.name === "TrackStartError") {
      return "The camera is already in use. Close other camera apps and try again.";
    }
  }

  return "The camera could not be opened. Check your browser permissions and try again.";
}

export function SelfieCapture() {
  const router = useRouter();
  const pageRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const isMountedRef = useRef(false);
  const animationContextRef = useRef<gsap.Context | null>(null);
  const [profile, setProfile] = useState<Profile>({ name: "", location: "" });
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState("");
  const [error, setError] = useState("");
  const [isOpening, setIsOpening] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, []);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setProfile(getSavedProfile());
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const context = gsap.context(() => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      gsap.from("[data-selfie-reveal]", {
        y: 14,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: "power2.out",
      });
    }, pageRef);
    animationContextRef.current = context;

    return () => {
      context.revert();
      animationContextRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!stream) return;

    const video = videoRef.current;
    if (video) {
      video.srcObject = stream;
      void video.play().catch(() => {
        setError(
          "The camera preview could not start. Close other camera apps and try again.",
        );
      });
    }

    return () => {
      if (video?.srcObject === stream) video.srcObject = null;
      stream.getTracks().forEach((track) => track.stop());
    };
  }, [stream]);

  function animateButton(target: HTMLButtonElement) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    animationContextRef.current?.add(() => {
      gsap.fromTo(
        target,
        { scale: 0.96 },
        { scale: 1, duration: 0.28, ease: "back.out(2.2)" },
      );
    });
  }

  async function openCamera() {
    setError("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setError(
        "Camera capture is not supported in this browser. Choose an image file instead.",
      );
      return;
    }

    setIsOpening(true);
    try {
      const nextStream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: { ideal: "user" },
          width: { ideal: 1280 },
          height: { ideal: 960 },
        },
      });
      if (!isMountedRef.current) {
        nextStream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = nextStream;
      setStream(nextStream);
    } catch (cameraError) {
      if (isMountedRef.current) setError(cameraErrorMessage(cameraError));
    } finally {
      if (isMountedRef.current) setIsOpening(false);
    }
  }

  function stopCamera() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setStream(null);
  }

  function captureSelfie() {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) {
      setError(
        "The camera image is not ready yet. Wait a moment and try again.",
      );
      return;
    }

    try {
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas is unavailable.");

      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
      const base64Image = dataUrl.split(",", 2)[1];
      if (!base64Image) throw new Error("The selfie could not be encoded.");

      setCapturedImage(dataUrl);
      setError("");
      stopCamera();
    } catch {
      setError(
        "The captured image is invalid. Reopen the camera and try again.",
      );
    }
  }

  async function continueWithSelfie() {
    if (!capturedImage) {
      setError("Capture a selfie before continuing.");
      return;
    }

    const base64Image = capturedImage.split(",", 2)[1];
    if (!base64Image) {
      setError(
        "The captured image is invalid. Retake your selfie and try again.",
      );
      return;
    }

    setIsSubmitting(true);
    setError("");
    try {
      const response = await analyzeImage(base64Image);
      console.info("Phase Three selfie API response:", response);

      const groups: DemographicGroup[] = ["race", "age", "gender"];
      const selections = Object.fromEntries(
        groups.map((group) => [
          group,
          sortDemographicScores(response.data[group])[0][0],
        ]),
      ) as Record<DemographicGroup, string>;

      saveAnalysis({ response, selections, source: "selfie" });
      router.push("/results");
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "The selfie could not be analyzed. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function retakeSelfie() {
    setCapturedImage("");
    setError("");
    void openCamera();
  }

  return (
    <main className="phase-page selfie-page" ref={pageRef}>
      <header className="site-header phase-header" data-selfie-reveal>
        <Brand />
        <span className="phase-step">
          03 <span>/</span> Selfie capture
        </span>
      </header>

      <div className="phase-layout selfie-layout">
        <SidebarSummary profile={profile} />
        <section
          className="phase-workspace selfie-workspace"
          aria-labelledby="selfie-title"
        >
          <div className="phase-heading" data-selfie-reveal>
            <p className="phase-eyebrow">Personalized analysis</p>
            <h1 id="selfie-title">Take a selfie</h1>
            <p>
              Position your face in the frame and capture a clear, front-facing
              image.
            </p>
          </div>

          <div
            className={`selfie-stage${stream ? " is-live" : ""}`}
            data-selfie-reveal
          >
            {capturedImage ? (
              <Image
                className="selfie-preview-image"
                src={capturedImage}
                alt="Captured selfie preview"
                fill
                unoptimized
                sizes="(max-width: 760px) 90vw, 640px"
              />
            ) : stream ? (
              <video
                ref={videoRef}
                className="selfie-video"
                autoPlay
                muted
                playsInline
                aria-label="Live camera preview"
              />
            ) : (
              <div className="selfie-placeholder" aria-hidden="true">
                <FiCamera />
                <span>Camera preview</span>
              </div>
            )}
          </div>

          {error && (
            <p className="phase-error" role="alert">
              {error}
            </p>
          )}
          <p className="selfie-status" aria-live="polite">
            {stream
              ? "Camera is on. Your image is not saved until you continue."
              : "Camera is off."}
          </p>

          <div className="selfie-controls" data-selfie-reveal>
            {!stream && !capturedImage && (
              <button
                className="phase-next"
                type="button"
                data-selfie-button
                disabled={isOpening}
                onClick={(event) => {
                  animateButton(event.currentTarget);
                  void openCamera();
                }}
              >
                <FiCamera aria-hidden="true" />
                {isOpening ? "Opening camera..." : "Open camera"}
              </button>
            )}
            {stream && (
              <button
                className="phase-next"
                type="button"
                data-selfie-button
                onClick={(event) => {
                  animateButton(event.currentTarget);
                  captureSelfie();
                }}
              >
                <FiCamera aria-hidden="true" />
                Capture selfie
              </button>
            )}
            {capturedImage && (
              <>
                <button
                  className="selfie-retake"
                  type="button"
                  data-selfie-button
                  disabled={isSubmitting}
                  onClick={(event) => {
                    animateButton(event.currentTarget);
                    retakeSelfie();
                  }}
                >
                  <FiRefreshCw aria-hidden="true" />
                  Retake selfie
                </button>
                <button
                  className="phase-next"
                  type="button"
                  data-selfie-button
                  disabled={isSubmitting}
                  onClick={(event) => {
                    animateButton(event.currentTarget);
                    void continueWithSelfie();
                  }}
                >
                  {isSubmitting ? "Analyzing..." : "Continue"}
                  <FiArrowUpRight aria-hidden="true" />
                </button>
              </>
            )}
          </div>

          <nav className="phase-navigation" aria-label="Selfie navigation">
            <Link href="/analysis-method" className="phase-back">
              Back
            </Link>
            <Link href="/upload" className="phase-back">
              Upload a file instead
            </Link>
          </nav>
        </section>
      </div>
    </main>
  );
}
