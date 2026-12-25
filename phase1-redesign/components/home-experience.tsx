"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

export type HomeSpot = {
  id: string;
  name: string;
  city: string | null;
  restaurant_type: string | null;
  cuisine_type: string | null;
  image_url: string | null;
  listing_status: string;
};

const filters = ["All", "Verified", "Grill", "Café", "Indian"];

export function HomeExperience({ spots }: { spots: HomeSpot[] }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [activeFilter, setActiveFilter] = useState("All");
  const current = spots[currentIndex] ?? spots[0];

  const filtered = useMemo(() => {
    const matches = (spot: HomeSpot) => {
      if (activeFilter === "All") return true;
      if (activeFilter === "Verified") return spot.listing_status === "verified";
      const searchable = `${spot.restaurant_type ?? ""} ${spot.cuisine_type ?? ""}`.toLowerCase();
      return searchable.includes(activeFilter.toLowerCase());
    };
    return spots.filter(matches).slice(0, 3);
  }, [activeFilter, spots]);

  function surprise() {
    if (spots.length < 2) return;
    let next = currentIndex;
    while (next === currentIndex) next = Math.floor(Math.random() * spots.length);
    setCurrentIndex(next);
  }

  return (
    <>
      <section className="hero">
        <div className="hero-image">
          {current?.image_url ? <img src={current.image_url} alt={current.name} /> : "Lead food photo"}
        </div>
        <aside>
          <p className="eyebrow">CAN&apos;T DECIDE?</p>
          {current ? (
            <h1><Link href={`/spots/${current.id}`}>{current.name}</Link></h1>
          ) : (
            <h1>Choose a spot</h1>
          )}
          {current?.city && <p>{current.city}</p>}
          <button type="button" onClick={surprise}>Surprise me</button>
          <h2>THIS WEEK&apos;S FOODIES</h2>
          <ul><li>Aisha, first to find</li><li>Yusuf, late-night regular</li><li>Sara, photo favourite</li></ul>
        </aside>
      </section>
      <section className="story">
        <h2>{current ? `Discover ${current.name}` : "Discover Halaal food"}</h2>
        {current && (
          <p>
            <Link href={`/spots/${current.id}`}>{current.name}{current.city ? `, ${current.city}` : ""}.</Link>
          </p>
        )}
      </section>
      <section className="web-spots">
        <div className="filters">
          {filters.map((filter) => (
            <button
              type="button"
              className={activeFilter === filter ? "active" : ""}
              onClick={() => setActiveFilter(filter)}
              key={filter}
            >
              {filter}
            </button>
          ))}
        </div>
        <p className="recent-added-label">RECENTLY ADDED</p>
        <div className="spot-grid">
          {filtered.map((spot) => (
            <Link href={`/spots/${spot.id}`} key={spot.id}>
              <div className="photo">{spot.image_url ? <img src={spot.image_url} alt="" /> : "Photo"}</div>
              <h2>{spot.name}</h2>
              <p>{spot.city || "South Africa"} · {spot.restaurant_type || "Restaurant"} · {spot.listing_status}</p>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}

export function MobileRecentFeed({ spots }: { spots: HomeSpot[] }) {
  const recent = spots.slice(0, 3);
  return (
    <>
      {recent.map((spot, index) => (
        <article className={`mobile-feed-card${index ? " compact-feed" : ""}`} key={spot.id}>
          <Link className={`mobile-feed-photo${index ? " small" : ""}`} href={`/spots/${spot.id}`}>
            {spot.image_url ? <img src={spot.image_url} alt="" /> : "Food photo"}
          </Link>
          <div className={index ? undefined : "mobile-feed-copy"}>
            <h2><Link href={`/spots/${spot.id}`}>{spot.name}</Link></h2>
            <p>{spot.city || "South Africa"}</p>
            {!index && <div className="feed-actions"><button>I want to go</button><button aria-label="Save spot">♡</button></div>}
          </div>
        </article>
      ))}
    </>
  );
}
