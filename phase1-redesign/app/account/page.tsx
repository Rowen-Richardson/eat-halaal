"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import { SignOutButton } from "@/components/sign-out-button";

export default function AccountPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [location, setLocation] = useState("");
  const [cellNumber, setCellNumber] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadAccount() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push("/auth"); return; }
      setEmail(user.email ?? "");
      const [{ data: profile }, { data: privateProfile }] = await Promise.all([
        supabase.from("profiles").select("display_name,bio,avatar_url,location").eq("id", user.id).maybeSingle(),
        supabase.from("profile_private").select("cell_number").eq("user_id", user.id).maybeSingle(),
      ]);
      setDisplayName(profile?.display_name ?? "");
      setBio(profile?.bio ?? "");
      setLocation(profile?.location ?? "");
      setAvatarUrl(profile?.avatar_url ?? "");
      setCellNumber(privateProfile?.cell_number ?? "");
    }
    void loadAccount();
  }, [router]);

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { router.push("/auth"); return; }
    const [profileResult, privateResult] = await Promise.all([
      supabase.from("profiles").update({ display_name: displayName, bio, location }).eq("id", user.id),
      supabase.from("profile_private").upsert({ user_id: user.id, cell_number: cellNumber }),
    ]);
    setMessage(profileResult.error?.message ?? privateResult.error?.message ?? "Profile saved.");
  }

  return (
    <main className="account-page">
      <header className="account-heading">
        <p className="eyebrow">YOUR ACCOUNT</p>
        <h1>{displayName || "Foodie profile"}</h1>
      </header>
      <form className="account-form" onSubmit={saveProfile}>
        <div className="account-avatar" aria-hidden="true">{avatarUrl ? <Image src={avatarUrl} alt="" width={96} height={96} unoptimized /> : (displayName || email).slice(0, 1).toUpperCase()}</div>
        <label>Display name<input value={displayName} onChange={(event) => setDisplayName(event.target.value)} /></label>
        <label>Bio<textarea value={bio} onChange={(event) => setBio(event.target.value)} /></label>
        <label>Location<input value={location} onChange={(event) => setLocation(event.target.value)} /></label>
        <label>Cell number<input value={cellNumber} onChange={(event) => setCellNumber(event.target.value)} /></label>
        <label>Email<input value={email} readOnly /></label>
        <button type="submit" className="text-fill">Save profile</button>
      </form>
      {message && <p role="status">{message}</p>}
      <SignOutButton />
    </main>
  );
}
