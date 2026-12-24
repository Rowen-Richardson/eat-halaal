"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function OnboardingPage() {
  const router = useRouter();
  const supabase = createClient();

  async function choose(owner: boolean) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { router.push("/auth"); return; }
    await supabase.from("profiles").update({ onboarding_complete: true }).eq("id", user.id);
    router.push(owner ? "/claim" : "/");
  }

  return (
    <main className="onboarding-page">
      <h1>How will you use Eat Halaal?</h1>
      <button onClick={() => choose(false)}>I&apos;m here to eat</button>
      <button onClick={() => choose(true)}>I own or manage a restaurant</button>
    </main>
  );
}
