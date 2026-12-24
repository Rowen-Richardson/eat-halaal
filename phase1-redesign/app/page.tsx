import Link from "next/link";
import { BrandLink } from "@/components/brand";

export default function Home() {
  return (
    <>
      <main className="desktop-layout web-home">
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
            <h1><Link href="/spots/corner-grill">Corner Grill</Link></h1>
            <p>Benoni</p>
            <button>Surprise me</button>
            <h2>THIS WEEK&apos;S FOODIES</h2>
            <ul><li>Aisha, first to find</li><li>Yusuf, late-night regular</li><li>Sara, photo favourite</li></ul>
          </aside>
        </section>
        <section className="story">
          <h2>The lamb chops people keep talking about</h2>
          <p><Link href="/spots/corner-grill">Corner Grill, Benoni.</Link> First found by Aisha.</p>
        </section>
        <section className="web-spots">
          <div className="filters"><button className="active">All</button><button>Verified</button><button>Grill</button><button>Café</button><button>Indian</button></div>
          <div className="spot-grid">
            <Link href="/spots/corner-grill"><div className="photo">Photo</div><h2>Corner Grill</h2><p>Benoni · Grill · Verified</p></Link>
            <Link href="/spots/chai-room"><div className="photo">Photo</div><h2>Chai Room</h2><p>Boksburg · Café · Community suggested</p></Link>
            <Link href="/spots/masala-yard"><div className="photo">Photo</div><h2>Masala Yard</h2><p>Kempton Park · Indian · Community suggested</p></Link>
          </div>
        </section>
        <section className="owners" id="owners">
          <h2>Own a spot? Claim it and add your menu.</h2>
          <Link href="/order/corner-grill">See a claimed page</Link>
        </section>
      </main>

      <main className="mobile-layout mobile-feed" id="spots">
        <h1 className="mobile-wordmark">EAT HALAAL</h1>
        <nav className="feed-tabs" aria-label="Feed"><button className="active">NEW</button><button>NEAR ME</button><button>FRIENDS</button></nav>
        <article className="mobile-feed-card">
          <Link className="mobile-feed-photo" href="/spots/corner-grill">Food photo</Link>
          <div className="mobile-feed-copy">
            <h2><Link href="/spots/corner-grill">Corner Grill</Link></h2><p>BENONI</p>
            <blockquote>Aisha found it: &quot;Order the lamb chops, trust me.&quot;</blockquote>
            <div className="feed-actions"><button>I want to go</button><button aria-label="12 likes">♡ 12</button></div>
          </div>
        </article>
        <article className="mobile-feed-card compact-feed">
          <Link className="mobile-feed-photo small" href="/spots/chai-room">Photo</Link>
          <div><h2><Link href="/spots/chai-room">Chai Room</Link></h2><p>Boksburg, found by Yusuf</p></div>
        </article>
        <nav className="bottom-nav" aria-label="Main">
          <Link href="/" className="active">FEED</Link>
          <Link className="bottom-add" href="/suggest" aria-label="Suggest a spot">+</Link>
          <Link href="/#spots">SPOTS</Link>
        </nav>
      </main>
    </>
  );
}
