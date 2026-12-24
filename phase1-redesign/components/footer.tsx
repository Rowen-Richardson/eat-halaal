"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { SignOutButton } from "@/components/sign-out-button";

export function Footer() {
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => setSignedIn(Boolean(data.user)));
  }, []);

  return (
    <footer className="site-footer">
      <p>Eat Halaal</p>
      <nav aria-label="Footer">
        {signedIn ? (
          <>
            <Link href="/account">Account</Link>
            <SignOutButton />
          </>
        ) : (
          <Link href="/auth">Sign in / Sign up</Link>
        )}
        <Link href="/suggest">Suggest a spot</Link>
        <Link href="/claim">Claim a restaurant</Link>
      </nav>
    </footer>
  );
}
