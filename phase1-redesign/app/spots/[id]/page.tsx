import Link from "next/link";
import { BrandLink } from "@/components/brand";

export default function WebSpotPage() {
  return (
    <main className="website">
      <header className="masthead">
        <BrandLink />
        <nav aria-label="Primary">
          <Link href="/">Explore</Link>
          <Link href="/journal/lamb-chops-benoni">Journal</Link>
          <Link className="action" href="/suggest">+ Suggest a spot</Link>
        </nav>
      </header>
      <section className="web-spot">
        <div className="spot-photo">Food photo</div>
        <div className="spot-details">
          <h1>Corner Grill</h1>
          <p className="location">BENONI · GRILL</p>
          <div className="rule-copy">
            <h2>Community suggested, not yet verified</h2>
            <p>Menu and directions unlock once it is verified.</p>
          </div>
          <blockquote>&quot;Order the lamb chops, trust me.&quot;</blockquote>
          <cite>Aisha, first to find it</cite>
          <p className="visited">4 people have been. Be the fifth.</p>
          <button className="bottom-action">I have been here</button>
        </div>
      </section>
    </main>
  );
}
