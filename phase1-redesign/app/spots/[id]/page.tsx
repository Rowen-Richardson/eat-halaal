import Link from "next/link";
import { BrandLink } from "@/components/brand";
import { Suspense } from "react";

const spots: Record<string, { name: string; area: string; type: string; quote: string; finder: string }> = {
  "corner-grill": { name: "Corner Grill", area: "BENONI", type: "GRILL", quote: "Order the lamb chops, trust me.", finder: "Aisha, first to find it" },
  "chai-room": { name: "Chai Room", area: "BOKSBURG", type: "CAFÉ", quote: "The chai is worth crossing town for.", finder: "Yusuf, late-night regular" },
  "masala-yard": { name: "Masala Yard", area: "KEMPTON PARK", type: "INDIAN", quote: "Come hungry and share everything.", finder: "Sara, photo favourite" },
};

async function SpotPageContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const spot = spots[id] ?? spots["corner-grill"];

  return (
    <>
      <main className="desktop-layout website">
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
            <h1>{spot.name}</h1><p className="location">{spot.area} · {spot.type}</p>
            <div className="rule-copy"><h2>Community suggested, not yet verified</h2><p>Menu and directions unlock once it is verified.</p></div>
            <blockquote>&quot;{spot.quote}&quot;</blockquote><cite>{spot.finder}</cite>
            <p className="visited">4 people have been. Be the fifth.</p>
            <button className="bottom-action">I have been here</button>
          </div>
        </section>
      </main>

      <main className="mobile-layout mobile-spot">
        <Link className="mobile-back" href="/" aria-label="Back">←</Link>
        <div className="mobile-spot-photo">Food photo</div>
        <section>
          <h1>{spot.name}</h1><p className="location">{spot.area} · {spot.type}</p>
          <div className="rule-copy"><h2>Community suggested, not yet verified</h2><p>Menu and directions unlock once it is verified.</p></div>
          <blockquote>&quot;{spot.quote}&quot;<cite>{spot.finder}</cite></blockquote>
          <h2>4 people have been. Be the fifth.</h2>
          <div className="stamps"><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/></div>
        </section>
        <button className="mobile-have-been">I have been here</button>
      </main>
    </>
  );
}

export default function SpotPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<main>Loading spot…</main>}>
      <SpotPageContent params={params} />
    </Suspense>
  );
}
