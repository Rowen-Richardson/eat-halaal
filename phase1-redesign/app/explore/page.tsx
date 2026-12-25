import Link from "next/link";
import { BrandLink } from "@/components/brand";
import { createClient } from "@/lib/supabase/server";
import { ExploreExperience, type ExploreSpot } from "@/components/explore-experience";

export const instant = false;

export default async function ExplorePage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("spots")
    .select("id,name,address,city,restaurant_type,cuisine_type,price_range,google_rating,image_url,listing_status,claimed_by")
    .order("name");
  const spots = (data ?? []) as ExploreSpot[];

  return (
    <main className="explore-page">
      <header className="masthead">
        <BrandLink />
        <nav aria-label="Primary">
          <Link className="explore-active" href="/explore">Explore</Link>
          <Link href="/journal/lamb-chops-benoni">Journal</Link>
          <Link href="/#owners">For owners</Link>
          <Link className="action" href="/suggest">+ Suggest a spot</Link>
      </nav>
      </header>
      <ExploreExperience spots={spots} />
    </main>
  );
}
