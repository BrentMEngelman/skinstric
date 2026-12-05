import { ProfileForm } from "@/components/profile-form";
import { Brand } from "@/components/brand";

export default function IntroductionPage() {
  return (
    <main className="introduction-page">
      <header className="site-header">
        <Brand />
        <div className="header-note">
          <span>YOUR PERSONAL SKINCARE EXPERIENCE</span>
        </div>
      </header>
      <ProfileForm />
      <footer className="introduction-footer">
        <span>SKINSTRIC © 2026</span>
        <span>YOUR DATA IS USED TO PERSONALIZE YOUR EXPERIENCE</span>
      </footer>
    </main>
  );
}
