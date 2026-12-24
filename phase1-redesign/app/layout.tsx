import type { ReactNode } from "react";
import "./globals.css";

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
      <body>{children}</body>
    </html>
  );
}
