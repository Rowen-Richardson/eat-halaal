import type { ReactNode } from "react";
import "./globals.css";
import { Footer } from "@/components/footer";
import { SiteHeader } from "@/components/site-header";

export const metadata = {
  title: "Eat Halaal",
  description: "Discover Halaal food in South Africa",
  icons: {
    icon: "/eat-halaal-mark.png",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>
        <SiteHeader />
        {children}
        <Footer />
      </body>
    </html>
  );
}
