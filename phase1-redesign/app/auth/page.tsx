"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"sign-in" | "sign-up" | "reset" | "update">(() =>
    typeof window !== "undefined" && new URLSearchParams(window.location.search).get("mode") === "update"
      ? "update"
      : "sign-in",
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const supabase = createClient();

  async function routeAfterSignIn() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", user.id);
    const roleNames = roles?.map((row) => row.role) ?? [];
    if (roleNames.includes("admin")) {
      router.push("/admin");
      router.refresh();
      return;
    }
    if (roleNames.includes("staff")) {
      router.push("/staff");
      router.refresh();
      return;
    }
    const { data: profile } = await supabase.from("profiles").select("onboarding_complete").eq("id", user.id).maybeSingle();
    if (!profile?.onboarding_complete) {
      router.push("/onboarding");
      router.refresh();
      return;
    }
    if (roleNames.includes("owner")) {
      const { data: restaurant } = await supabase.from("spots").select("id").eq("claimed_by", user.id).limit(1).maybeSingle();
      router.push(restaurant ? `/spots/${restaurant.id}` : "/claim");
      router.refresh();
      return;
    }
    router.push("/");
    router.refresh();
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setMessage("");
    if (mode === "sign-in") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMessage(error.message);
      else await routeAfterSignIn();
    } else if (mode === "sign-up") {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${window.location.origin}/auth/callback?next=/onboarding` },
      });
      if (error) setMessage(error.message);
      else router.push("/onboarding");
    } else if (mode === "reset") {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/callback?next=/auth?mode=update`,
      });
      setMessage(error ? error.message : "Check your email for a reset link.");
    } else {
      const { error } = await supabase.auth.updateUser({ password });
      setMessage(error ? error.message : "Password updated.");
    }
  }

  return (
    <main className="auth-page">
      <h1>{mode === "sign-up" ? "Sign up" : mode === "reset" ? "Reset password" : mode === "update" ? "Choose a new password" : "Sign in"}</h1>
      <form onSubmit={submit}>
        {(mode === "sign-in" || mode === "sign-up" || mode === "reset") && (
          <label>Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
        )}
        {(mode === "sign-in" || mode === "sign-up" || mode === "update") && (
          <label>Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
        )}
        <button type="submit">{mode === "reset" ? "Send reset link" : mode === "update" ? "Update password" : mode === "sign-up" ? "Create account" : "Sign in"}</button>
      </form>
      {message && <p role="status">{message}</p>}
      <div className="auth-options">
        {mode !== "sign-in" && <button onClick={() => setMode("sign-in")}>Sign in</button>}
        {mode !== "sign-up" && <button onClick={() => setMode("sign-up")}>Sign up</button>}
        {mode !== "reset" && <button onClick={() => setMode("reset")}>Reset password</button>}
      </div>
    </main>
  );
}
