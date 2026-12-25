import Link from "next/link";
import { BrandLink } from "@/components/brand";
import { createClient as createSupabaseServerClient } from "@/lib/supabase/server";
import { HomeExperience, MobileRecentFeed, type HomeSpot } from "@/components/home-experience";

export const instant = false;

export default async function Home() {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("spots")
    .select("id,name,city,restaurant_type,cuisine_type,image_url,listing_status")
    .order("created_at", { ascending: false })
    .limit(12);
  const spots = (data ?? []) as HomeSpot[];

  return (
    <>
      <main className="desktop-layout web-home">
        <header className="masthead">
          <BrandLink />
          <nav aria-label="Primary">
            <Link href="/explore">Explore</Link>
            <Link href="/journal/lamb-chops-benoni">Journal</Link>
            <a href="#owners">For owners</a>
            <Link className="action" href="/suggest">+ Suggest a spot</Link>
          </nav>
        </header>
        <HomeExperience spots={spots} />
        <section className="owners" id="owners">
          <h2>Own a spot? Claim it and add your menu.</h2>
          <Link href="/claim">Claim it</Link>
        </section>
      </main>

      <main className="mobile-layout mobile-feed" id="spots">
        <h1 className="mobile-wordmark">EAT HALAAL</h1>
        <nav className="feed-tabs" aria-label="Feed"><button className="active">NEW</button><button>NEAR ME</button><button>FRIENDS</button></nav>
        <MobileRecentFeed spots={spots} />
        <nav className="bottom-nav" aria-label="Main">
          <Link href="/" className="active">FEED</Link>
          <Link className="bottom-add" href="/suggest" aria-label="Suggest a spot">+</Link>
          <Link href="/#spots">SPOTS</Link>
        </nav>
      </main>
    </>
  );
}
