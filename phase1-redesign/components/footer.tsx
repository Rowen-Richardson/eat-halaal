"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { SignOutButton } from "@/components/sign-out-button";

export function Footer() {
  const [signedIn, setSignedIn] = useState(false);
  const [visible, setVisible] = useState(false);
  const footerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => setSignedIn(Boolean(data.user)));
  }, []);

  useEffect(() => {
    const footer = footerRef.current;
    if (!footer) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setVisible(true);
    }, { threshold: 0.15 });
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  return (
    <footer ref={footerRef} className={`site-footer reveal-footer${visible ? " is-visible" : ""}`}>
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
