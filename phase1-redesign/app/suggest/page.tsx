import Link from "next/link";
import { BrandLink } from "@/components/brand";
import { SuggestExperience } from "@/components/suggest-experience";

export default function SuggestPage() {
  return (
    <>
      <main className="desktop-layout website">
        <header className="masthead"><BrandLink /><Link className="back-link" href="/">← Explore</Link></header>
        <section className="web-suggest">
          <h1>Found somewhere good?</h1>
          <SuggestExperience variant="desktop" />
        </section>
      </main>

      <main className="mobile-layout mobile-suggest">
        <Link className="mobile-back-text" href="/">← Feed</Link>
        <h1>Found somewhere good?</h1>
        <SuggestExperience variant="mobile" />
      </main>
    </>
  );
}
