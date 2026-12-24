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

  async function submit(event: FormEvent) {
    event.preventDefault();
    setMessage("");
    if (mode === "sign-in") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMessage(error.message);
      else { router.push("/"); router.refresh(); }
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
