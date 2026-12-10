import Image from "next/image";
import Link from "next/link";
import { FiArrowLeft } from "react-icons/fi";
import { SiteHeader } from "@/components/site-header";
import CameraIcon from "../../assets/camera.svg";
import CameraLine from "../../assets/CamLine.svg";
import GalleryIcon from "../../assets/gallery.svg";
import GalleryLine from "../../assets/GalleryLine.svg";

export default function AnalysisMethodPage() {
  return (
    <main className="phase-page method-page">
      <SiteHeader />

      <section className="method-content" aria-labelledby="method-title">
        <h1 id="method-title" className="method-title">
          To start analysis
        </h1>

        <div className="method-options">
          <Link
            className="method-choice method-choice-camera"
            href="/selfie"
            aria-label="Take a selfie using your camera"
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
          </Link>

          <Link
            className="method-choice method-choice-gallery"
            href="/upload"
            aria-label="Upload a photo from your device"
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
          </Link>
        </div>

        <Link href="/introduction" className="method-back">
          <FiArrowLeft aria-hidden="true" />
          <span>Back</span>
        </Link>
      </section>
    </main>
  );
}
