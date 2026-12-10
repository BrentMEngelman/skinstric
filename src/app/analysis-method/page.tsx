"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type MouseEvent,
} from "react";
import { gsap } from "gsap";
import {
  FiArrowLeft,
  FiArrowUpRight,
  FiCamera,
  FiImage,
  FiRefreshCw,
  FiTrash2,
  FiX,
} from "react-icons/fi";
import { SiteHeader } from "@/components/site-header";
import {
  analyzeImage,
  imageToBase64,
  saveAnalysis,
  sortDemographicScores,
  type DemographicGroup,
} from "@/lib/phase-two";
import CameraIcon from "../../assets/camera.svg";
import CameraLine from "../../assets/CamLine.svg";
import GalleryIcon from "../../assets/gallery.svg";
import GalleryLine from "../../assets/GalleryLine.svg";
import { BackAction } from "@/components/backaction";

type ModalMode = "selfie" | "upload" | null;

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
const ANALYSIS_ROUTE = "/results";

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

export default function AnalysisMethodPage() {
  const router = useRouter();
  const pageRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const isMountedRef = useRef(false);
  const animationContextRef = useRef<gsap.Context | null>(null);

  const [activeModal, setActiveModal] = useState<ModalMode>(null);

  // Selfie state
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState("");
  const [isOpening, setIsOpening] = useState(false);

  // Upload state
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");

  // Shared state
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setStream(null);
  }, []);

  const closeModal = useCallback(() => {
    if (isSubmitting) return;
    stopCamera();
    setCapturedImage("");
    setFile(null);
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return "";
    });
    setError("");
    setActiveModal(null);
  }, [isSubmitting, stopCamera]);

  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!previewUrl) return;
    return () => {
      URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  useEffect(() => {
    if (!activeModal) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeModal();
      }
    }

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeModal, closeModal]);

  useEffect(() => {
    const context = gsap.context(() => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      gsap.from("[data-method-reveal]", {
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

  function openModal(
    event: MouseEvent<HTMLButtonElement>,
    nextMode: Exclude<ModalMode, null>,
  ) {
    event.preventDefault();
    if (isSubmitting) return;

    stopCamera();
    setCapturedImage("");
    setFile(null);
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return "";
    });
    setError("");
    setActiveModal(nextMode);
  }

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
        "Camera capture is not supported in this browser. Switch to Upload a photo instead.",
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

  function retakeSelfie() {
    setCapturedImage("");
    setError("");
    void openCamera();
  }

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

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(nextFile);
    setPreviewUrl(URL.createObjectURL(nextFile));
  }

  function removeImage() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl("");
    setError("");
  }

  async function submitBase64Image(
    base64Image: string,
    source: "selfie" | "upload",
  ) {
    setIsSubmitting(true);
    setError("");
    try {
      const response = await analyzeImage(base64Image);
      console.info(`Analysis API response (${source}):`, response);

      const groups: DemographicGroup[] = ["race", "age", "gender"];
      const selections = Object.fromEntries(
        groups.map((group) => [
          group,
          sortDemographicScores(response.data[group])[0][0],
        ]),
      ) as Record<DemographicGroup, string>;

      saveAnalysis({ response, selections, source });
      stopCamera();
      router.push(ANALYSIS_ROUTE);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "The image could not be analyzed. Please try again.",
      );
    } finally {
      if (isMountedRef.current) setIsSubmitting(false);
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

    await submitBase64Image(base64Image, "selfie");
  }

  async function submitUploadedImage() {
    if (!file) return;
    const base64Image = await imageToBase64(file);
    await submitBase64Image(base64Image, "upload");
  }

  return (
    <main className="phase-page method-page" ref={pageRef}>
      <SiteHeader reveal />

      <div className="phase-layout">
        <section className="phase-workspace" aria-labelledby="method-title">
          <div className="phase-heading" data-method-reveal>
            <p className="phase-eyebrow">Skin analysis</p>
            <h1 id="method-title">To start analysis</h1>
            <p>
              Take a selfie or upload a clear, front-facing photo right here to
              continue to your analysis.
            </p>
          </div>

          <div
            className="method-options"
            role="group"
            aria-label="Choose input method"
            data-method-reveal
          >
            <button
              type="button"
              aria-pressed={activeModal === "selfie"}
              aria-label="Take a selfie using your camera"
              className={`method-choice method-choice-camera${activeModal === "selfie" ? " is-selected" : ""}`}
              onClick={(event) => openModal(event, "selfie")}
            >
              <span className="method-choice-frame" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
              <Image
                className="method-choice-icon"
                src={CameraIcon}
                alt=""
                width={136}
                height={136}
                aria-hidden="true"
              />
              <Image
                className="method-callout-line"
                src={CameraLine}
                alt=""
                width={67}
                height={60}
                aria-hidden="true"
              />
              <span className="method-callout method-callout-camera">
                <strong>Take a selfie</strong>
                <span>Use your camera</span>
              </span>
            </button>

            <button
              type="button"
              aria-pressed={activeModal === "upload"}
              aria-label="Upload a photo from your device"
              className={`method-choice method-choice-gallery${activeModal === "upload" ? " is-selected" : ""}`}
              onClick={(event) => openModal(event, "upload")}
            >
              <span className="method-choice-frame" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
              <Image
                className="method-choice-icon"
                src={GalleryIcon}
                alt=""
                width={136}
                height={136}
                aria-hidden="true"
              />
              <Image
                className="method-callout-line"
                src={GalleryLine}
                alt=""
                width={67}
                height={60}
                aria-hidden="true"
              />
              <span className="method-callout method-callout-gallery">
                <strong>Upload a photo</strong>
                <span>From your device</span>
              </span>
            </button>
          </div>

          {activeModal !== null && (
            <div
              className="method-modal-backdrop"
              role="presentation"
              onClick={(event) => {
                if (event.target === event.currentTarget) closeModal();
              }}
              style={{
                position: "fixed",
                inset: 0,
                zIndex: 50,
                backgroundColor: "rgba(15, 23, 42, 0.65)",
                backdropFilter: "blur(4px)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "1.25rem",
              }}
            >
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="method-modal-title"
                style={{
                  width: "100%",
                  maxWidth: "640px",
                  maxHeight: "90dvh",
                  overflowY: "auto",
                  backgroundColor: "#ffffff",
                  color: "#111827",
                  borderRadius: "1rem",
                  padding: "1.75rem",
                  boxShadow: "0 24px 60px rgba(0, 0, 0, 0.25)",
                  position: "relative",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    gap: "1rem",
                    marginBottom: "1.25rem",
                  }}
                >
                  <div>
                    <h2
                      id="method-modal-title"
                      style={{ margin: "0 0 0.25rem" }}
                    >
                      {activeModal === "selfie"
                        ? "Take a selfie"
                        : "Upload your image"}
                    </h2>
                    <p style={{ margin: 0 }}>
                      {activeModal === "selfie"
                        ? "Position your face in the frame and capture a clear, front-facing image."
                        : "Select a clear, front-facing image for your personalized analysis."}
                    </p>
                  </div>

                  <button
                    type="button"
                    aria-label="Close modal"
                    disabled={isSubmitting}
                    onClick={closeModal}
                    style={{
                      background: "transparent",
                      border: "1px solid rgba(0, 0, 0, 0.15)",
                      borderRadius: "9999px",
                      width: "2.25rem",
                      height: "2.25rem",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: isSubmitting ? "not-allowed" : "pointer",
                      flexShrink: 0,
                    }}
                  >
                    <FiX aria-hidden="true" />
                  </button>
                </div>

                {activeModal === "selfie" ? (
                  <div className="selfie-panel">
                    <div className={`selfie-stage${stream ? " is-live" : ""}`}>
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

                    <p className="selfie-status" aria-live="polite">
                      {stream
                        ? "Camera is on. Your image is not saved until you continue."
                        : "Camera is off."}
                    </p>

                    <div className="selfie-controls">
                      {!stream && !capturedImage && (
                        <button
                          className="phase-next"
                          type="button"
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
                            disabled={isSubmitting}
                            onClick={(event) => {
                              animateButton(event.currentTarget);
                              void continueWithSelfie();
                            }}
                          >
                            {isSubmitting ? "Analyzing..." : "Go to analysis"}
                            <FiArrowUpRight aria-hidden="true" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="upload-panel">
                    <div
                      className={`upload-stage${previewUrl ? " has-preview" : ""}`}
                    >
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
                              <label
                                className="upload-replace"
                                htmlFor="image-file"
                              >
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
                          <span className="upload-empty-title">
                            Choose an image
                          </span>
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

                    <div className="selfie-controls">
                      <button
                        className="phase-next"
                        type="button"
                        disabled={!file || isSubmitting}
                        onClick={() => void submitUploadedImage()}
                      >
                        {isSubmitting ? "Analyzing..." : "Go to analysis"}
                        <FiArrowUpRight aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )}

                {error && (
                  <p className="phase-error" role="alert">
                    {error}
                  </p>
                )}
              </div>
            </div>
          )}

          <nav className="phase-navigation" aria-label="Method navigation">
            <BackAction
              href="/introduction"
              className="method-back phase-back"
              onClick={stopCamera}
            />
          </nav>
        </section>
      </div>
    </main>
  );
}
