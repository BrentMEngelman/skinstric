import { ProfileForm } from "@/components/profile-form";
import { SiteHeader } from "@/components/site-header";

export default function IntroductionPage() {
  return (
    <main className="introduction-page">
      <SiteHeader />
      <ProfileForm />
    </main>
  );
}
