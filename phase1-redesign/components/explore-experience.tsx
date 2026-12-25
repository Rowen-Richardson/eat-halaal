"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

export type ExploreSpot = {
  id: string;
  name: string;
  address: string | null;
  city: string | null;
  restaurant_type: string | null;
  cuisine_type: string | null;
  price_range: string | null;
  google_rating: number | null;
  image_url: string | null;
  listing_status: string;
  claimed_by: string | null;
};

function CustomSelect({
  label,
  placeholder,
  value,
  options,
  onChange,
}: {
  label: string;
  placeholder: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onPointer(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <div className="custom-select" ref={rootRef}>
      <span className="custom-select-label">{label}</span>
      <button
        type="button"
        className="custom-select-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((shown) => !shown)}
      >
        <span>{value || placeholder}</span><b aria-hidden="true">{open ? "−" : "+"}</b>
      </button>
      {open && (
        <div className="custom-select-menu" role="listbox" aria-label={label}>
          <button type="button" role="option" aria-selected={!value} onClick={() => { onChange(""); setOpen(false); }}>
            {placeholder}
          </button>
          {options.map((option) => (
            <button
              type="button"
              role="option"
              aria-selected={value === option}
              onClick={() => { onChange(option); setOpen(false); }}
              key={option}
            >
              {option}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Check({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="explore-check">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span aria-hidden="true" />
      {label}
    </label>
  );
}

export function ExploreExperience({ spots }: { spots: ExploreSpot[] }) {
  const [search, setSearch] = useState("");
  const [city, setCity] = useState("");
  const [restaurantType, setRestaurantType] = useState("");
  const [rating, setRating] = useState("");
  const [claimable, setClaimable] = useState(false);
  const [contentsOpen, setContentsOpen] = useState(false);

  const cities = useMemo(() => [...new Set(spots.map((spot) => spot.city).filter((value): value is string => Boolean(value)))].sort(), [spots]);
  const types = useMemo(() => [...new Set(spots.map((spot) => spot.restaurant_type).filter((value): value is string => Boolean(value)))].sort(), [spots]);
  const ratingOptions = ["4.5+", "4+", "3.5+", "3+"];

  const results = useMemo(() => spots.filter((spot) => {
    if (search && !spot.name.toLowerCase().includes(search.toLowerCase())) return false;
    if (city && spot.city !== city) return false;
    if (restaurantType && spot.restaurant_type !== restaurantType) return false;
    if (claimable && spot.claimed_by) return false;
    if (rating) {
      const minimum = Number(rating.replace("+", ""));
      if ((spot.google_rating ?? 0) < minimum) return false;
    }
    return true;
  }), [spots, search, city, restaurantType, rating, claimable]);

  function clearAll() {
    setSearch("");
    setCity("");
    setRestaurantType("");
    setRating("");
    setClaimable(false);
  }

  const filters = (
    <div className="explore-filters">
      <label className="explore-search">
        <span>Search restaurants</span>
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Type a name" />
      </label>
      <CustomSelect label="City" placeholder="Select city" value={city} options={cities} onChange={setCity} />
      <CustomSelect label="Restaurant type" placeholder="Select type" value={restaurantType} options={types} onChange={setRestaurantType} />
      <CustomSelect label="Minimum rating" placeholder="Any rating" value={rating} options={ratingOptions} onChange={setRating} />
      <Check label="Show claimable restaurants only" checked={claimable} onChange={setClaimable} />
      <button type="button" className="explore-clear" onClick={clearAll}>Clear all</button>
    </div>
  );

  return (
    <div className="explore-layout">
      <aside className="explore-sidebar">
        <button type="button" className="explore-contents-toggle" aria-expanded={contentsOpen} onClick={() => setContentsOpen((open) => !open)}>
          Contents {contentsOpen ? "−" : "+"}
        </button>
        <h1>CONTENTS</h1>
        <div className={contentsOpen ? "explore-mobile-filters open" : "explore-mobile-filters"}>{filters}</div>
        <p className="explore-unavailable">Unavailable: cuisine type, price range, Halaal-certified and verified status are not available in the public restaurant data shown by the app.</p>
      </aside>
      <section className="explore-results" aria-live="polite">
        {results.length ? (
          <div className="explore-grid">
            {results.map((spot) => (
              <Link className="explore-card" href={`/spots/${spot.id}`} key={spot.id}>
                <div className="explore-card-photo">
                  {spot.image_url ? <img src={spot.image_url} alt="" /> : "No photo"}
                </div>
                <div className="explore-card-rule" />
                <h2>{spot.name}</h2>
                <p>{spot.city || "South Africa"} · {spot.restaurant_type || "Restaurant"}</p>
                <span>View place →</span>
              </Link>
            ))}
          </div>
        ) : (
          <p className="explore-empty">Nothing matches yet. Try clearing a filter.</p>
        )}
      </section>
    </div>
  );
}
