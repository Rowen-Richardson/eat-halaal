"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function SiteHeader() {
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => setSignedIn(Boolean(data.user)));
  }, []);

  return (
    <header className="site-header">
      <Link href="/" className="site-header-wordmark">Eat Halaal</Link>
      <Link href={signedIn ? "/account" : "/auth"}>{signedIn ? "Account" : "Sign in"}</Link>
    </header>
  );
}
