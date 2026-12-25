import type { ReactNode } from "react";
import { Suspense } from "react";
import "./globals.css";
import { AppChrome } from "@/components/app-chrome";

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
        <Suspense fallback={children}>
          <AppChrome>{children}</AppChrome>
        </Suspense>
      </body>
    </html>
  );
}
