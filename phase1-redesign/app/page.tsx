import Link from "next/link";
import { BrandLink } from "@/components/brand";

export default function Home() {
  return (
    <main className="web-home">
      <header className="masthead">
        <BrandLink />
        <nav aria-label="Primary">
          <Link href="/">Explore</Link>
          <Link href="/journal/lamb-chops-benoni">Journal</Link>
          <a href="#owners">For owners</a>
          <Link className="action" href="/suggest">+ Suggest a spot</Link>
        </nav>
      </header>
      <section className="hero">
        <div className="hero-image">Lead food photo</div>
        <aside>
          <p className="eyebrow">CAN&apos;T DECIDE?</p>
          <h1>Corner Grill</h1>
          <p>Benoni</p>
          <button>Surprise me</button>
          <h2>THIS WEEK&apos;S FOODIES</h2>
          <ul>
            <li>Aisha, first to find</li>
            <li>Yusuf, late-night regular</li>
            <li>Sara, photo favourite</li>
          </ul>
        </aside>
      </section>
      <section className="story">
        <h2>The lamb chops people keep talking about</h2>
        <p><Link href="/spots/corner-grill">Corner Grill, Benoni.</Link> First found by Aisha.</p>
      </section>
      <section className="owners" id="owners">
        <h2>Own a spot? Claim it and add your menu.</h2>
        <Link href="/order/corner-grill">See a claimed page</Link>
      </section>
    </main>
  );
}
