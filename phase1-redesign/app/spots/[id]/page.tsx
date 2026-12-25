import Link from "next/link";
import { BrandLink } from "@/components/brand";
import { createClient } from "@/lib/supabase/server";

export const instant = false;

export default async function SpotPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: spot } = await supabase
    .from("spots")
    .select("id,name,address,city,phone,restaurant_type,image_url,listing_status,description")
    .eq("id", id)
    .maybeSingle();

  if (!spot) {
    return <main><h1>Spot not found</h1><Link href="/">Back to explore</Link></main>;
  }

  const address = spot.address || `${spot.name}${spot.city ? `, ${spot.city}` : ""}`;
  const mapQuery = encodeURIComponent(address);
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${mapQuery}`;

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
          <div className="spot-photo">{spot.image_url ? <img src={spot.image_url} alt={`${spot.name} cover`} /> : "No photo"}</div>
          <div className="spot-details">
            <h1>{spot.name}</h1>
            <p className="location">{spot.city || "South Africa"} · {spot.restaurant_type || "Restaurant"}</p>
            <div className="rule-copy"><h2>{spot.listing_status === "suggested" ? "Community suggested" : spot.listing_status}</h2></div>
            {spot.description && <blockquote>&quot;{spot.description}&quot;</blockquote>}
            {spot.phone && <p>{spot.phone}</p>}
            <button className="bottom-action text-fill">I have been here</button>
            <div className="spot-map">
              <iframe title={`Map for ${spot.name}`} src={`https://www.google.com/maps?q=${mapQuery}&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
              <div className="map-details">
                <p>{address}</p>
                <a href={directionsUrl} target="_blank" rel="noreferrer">Get directions</a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <main className="mobile-layout mobile-spot">
        <Link className="mobile-back" href="/" aria-label="Back">←</Link>
        <div className="mobile-spot-photo">{spot.image_url ? <img src={spot.image_url} alt={`${spot.name} cover`} /> : "No photo"}</div>
        <section>
          <h1>{spot.name}</h1>
          <p className="location">{spot.city || "South Africa"} · {spot.restaurant_type || "Restaurant"}</p>
          <div className="rule-copy"><h2>{spot.listing_status === "suggested" ? "Community suggested" : spot.listing_status}</h2></div>
          {spot.description && <blockquote>&quot;{spot.description}&quot;</blockquote>}
          {spot.phone && <p>{spot.phone}</p>}
          <div className="spot-map">
            <iframe title={`Map for ${spot.name}`} src={`https://www.google.com/maps?q=${mapQuery}&output=embed`} loading="lazy" />
            <div className="map-details"><p>{address}</p><a href={directionsUrl} target="_blank" rel="noreferrer">Get directions</a></div>
          </div>
        </section>
        <button className="mobile-have-been text-fill">I have been here</button>
      </main>
    </>
  );
}
