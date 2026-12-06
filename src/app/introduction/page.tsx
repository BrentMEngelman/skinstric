import { ProfileForm } from "@/components/profile-form";
import { Brand } from "@/components/brand";

export default function IntroductionPage() {
  return (
    <main className="introduction-page">
      <header className="site-header">
        <Brand />
      </header>
      <ProfileForm />
    </main>
  );
}
