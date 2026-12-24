import Link from "next/link";
import { BrandLink } from "@/components/brand";

export default function JournalPage() {
  return (
    <main className="journal">
      <header><BrandLink /><span>JOURNAL</span></header>
      <article>
        <h1>Where to eat lamb chops in Benoni</h1>
        <p className="byline">By [author name] · Updated [date] · We visited on [visit date]</p>
        <p className="lede">Short answer: start at Corner Grill. [One or two honest sentences on why.]</p>
        <div className="hero-photo">Your own photo from the visit</div>
        <h2>Corner Grill</h2>
        <p>[What you ordered, what it cost, what was good and what was not. First-hand detail is what sets this apart.]</p>
        <div className="facts"><p><b>Halaal status:</b> [certifier and date checked]</p><p><b>Address:</b> [street address]</p><p><b>Price:</b> [price of the dish]</p></div>
        <Link className="action" href="/spots/corner-grill">See the spot and add your stamp</Link>
        <h2>Common questions</h2><h3>Is it certified?</h3><p>[Answer with the certifier and date checked.]</p>
      </article>
    </main>
  );
}
