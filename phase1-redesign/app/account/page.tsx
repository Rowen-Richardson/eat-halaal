"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { SignOutButton } from "@/components/sign-out-button";

export default function AccountPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) router.push("/auth");
      else setEmail(data.user.email ?? "");
    });
  }, [router]);

  return (
    <main className="account-page">
      <h1>Account</h1>
      <p>{email}</p>
      <SignOutButton />
    </main>
  );
}
