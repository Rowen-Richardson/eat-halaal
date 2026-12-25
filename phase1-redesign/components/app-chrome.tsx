"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Footer } from "@/components/footer";
import { SiteHeader } from "@/components/site-header";

function hasPageHeader(pathname: string) {
  return (
    pathname === "/" ||
    pathname === "/explore" ||
    pathname === "/suggest" ||
    pathname.startsWith("/spots/") ||
    pathname.startsWith("/order/") ||
    pathname.startsWith("/journal/")
  );
}

export function AppChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <>
      {!hasPageHeader(pathname) && <SiteHeader />}
      {children}
      <Footer />
    </>
  );
}
