"use client";

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type PlaceResult = {
  id: string;
  name: string;
  address?: string;
  city?: string;
  district?: string;
  province?: string;
  postalCode?: string;
  phone?: string;
  website?: string;
  latitude: number;
  longitude: number;
  rating?: number;
  reviewCount?: number;
  price?: string;
  hours?: { status?: string; detail?: string };
  image?: string;
};

const diningStyles = ["Indian", "Burger", "Cafe", "Grill", "Bakery", "Fast food", "Fine dining"];

export function SuggestExperience({ variant }: { variant: "desktop" | "mobile" }) {
  const router = useRouter();
  const [results, setResults] = useState<PlaceResult[]>([]);
  const [selected, setSelected] = useState<PlaceResult | null>(null);
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [area, setArea] = useState("");
  const [phone, setPhone] = useState("");
  const [reason, setReason] = useState("");
  const [diningStyle, setDiningStyle] = useState("");
  const [halaalEvidence, setHalaalEvidence] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const searchSequence = useRef(0);

  function resetForm() {
    setResults([]);
    setSelected(null);
    setName("");
    setAddress("");
    setArea("");
    setPhone("");
    setReason("");
    setDiningStyle("");
    setHalaalEvidence("");
  }

  function finishSubmission() {
    resetForm();
    const returnTo =
      sessionStorage.getItem("eat-halaal:suggest-return") || "/";
    sessionStorage.removeItem("eat-halaal:suggest-return");
    router.push(returnTo);
    router.refresh();
  }

  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => setLocation({ latitude: coords.latitude, longitude: coords.longitude }),
      () => setLocation(null),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 },
    );
  }, []);

  useEffect(() => {
    const referrer = document.referrer ? new URL(document.referrer) : null;
    if (
      referrer &&
      referrer.origin === window.location.origin &&
      referrer.pathname !== "/suggest"
    ) {
      sessionStorage.setItem("eat-halaal:suggest-return", `${referrer.pathname}${referrer.search}`);
    }
  }, []);

  const searchPlaces = useCallback(async (term: string, coords = location) => {
    if (term.trim().length < 2) {
      setResults([]);
      return;
    }
    const sequence = ++searchSequence.current;
    setLoading(true);
    try {
      const params = new URLSearchParams({ q: term.trim() });
      if (coords) {
        params.set("lat", String(coords.latitude));
        params.set("lng", String(coords.longitude));
      }
      const response = await fetch(`/api/places/search?${params}`);
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Place search failed.");
      if (sequence !== searchSequence.current) return;
      setResults(payload.results ?? []);
    } catch (error) {
      if (sequence === searchSequence.current) setMessage(error instanceof Error ? error.message : "Place search failed.");
    } finally {
      if (sequence === searchSequence.current) setLoading(false);
    }
  }, [location]);

  useEffect(() => {
    if (!name.trim() || (selected && selected.name === name)) return;
    const timeout = window.setTimeout(() => void searchPlaces(name), 350);
    return () => window.clearTimeout(timeout);
  }, [name, selected, searchPlaces]);

  function choosePlace(place: PlaceResult) {
    setSelected(place);
    setName(place.name);
    setAddress(place.address ?? "");
    setArea(place.city || place.district || place.province || "");
    setPhone(place.phone ?? "");
    setResults([]);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setMessage("");
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setMessage("Sign in before suggesting a spot.");
      return;
    }
    if (!name.trim() || !address.trim()) {
      setMessage("Choose a Google result or enter a restaurant name and address.");
      return;
    }
    const googleEnrichedSpot = {
      name,
      description: reason || null,
      address,
      city: area || null,
      latitude: selected?.latitude ?? null,
      longitude: selected?.longitude ?? null,
      phone,
      google_place_id: selected?.id || null,
      google_rating: selected?.rating ?? null,
      google_review_count: selected?.reviewCount ?? null,
      image_url: selected?.image || null,
      restaurant_type: diningStyle || null,
      listing_status: "suggested",
      suggested_by: user.id,
    };
    const { error } = await supabase.from("spots").insert(googleEnrichedSpot);
    if (!error) {
      finishSubmission();
      return;
    }

    const likelySchemaCacheIssue =
      /google_place_id|schema cache|could not find the '[^']+' column/i.test(error.message);
    if (!likelySchemaCacheIssue) {
      setMessage(error.message);
      return;
    }

    const coreSpot = {
      name,
      description: reason || null,
      address,
      city: area || null,
      latitude: selected?.latitude ?? null,
      longitude: selected?.longitude ?? null,
      phone,
      listing_status: "suggested",
      suggested_by: user.id,
    };
    const { error: coreError } = await supabase.from("spots").insert(coreSpot);
    if (coreError) {
      setMessage(`${error.message}. Core submission also failed: ${coreError.message}`);
      return;
    }
    finishSubmission();
  }

  const photo = selected?.image ? (
    <Image
      className="suggest-google-photo"
      src={selected.image}
      alt={`${name || "Restaurant"} cover`}
      fill
      sizes={variant === "desktop" ? "(min-width: 768px) 520px" : "100vw"}
      unoptimized
    />
  ) : null;

  const form = (
    <form className={variant === "desktop" ? "suggest-form" : "mobile-suggest-form"} onSubmit={submit}>
      <label>Name of the spot
        <input
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setSelected(null);
            setResults([]);
          }}
          placeholder="Start typing a restaurant name"
          autoComplete="off"
        />
      </label>
      <div className="google-place-picker">
        {loading && <small className="place-search-status" role="status">Searching nearby…</small>}
        {results.length > 0 && (
          <div className="place-results" role="listbox" aria-label="Google matches">
            {results.map((place) => (
              <button type="button" key={place.id} onClick={() => choosePlace(place)} role="option" aria-selected={selected?.id === place.id}>
                {place.image && <Image src={place.image} alt="" width={72} height={72} unoptimized />}
                <span><b>{place.name}</b><small>{place.address}</small></span>
              </button>
            ))}
          </div>
        )}
      </div>
      <label>Address<input value={address} onChange={(event) => setAddress(event.target.value)} /></label>
      <label>Area<input value={area} onChange={(event) => setArea(event.target.value)} /></label>
      <label>Phone <small>(from Google)</small><input value={phone} onChange={(event) => setPhone(event.target.value)} /></label>
      {selected?.hours?.status && <p className="suggest-hours">Hours: {selected.hours.status}{selected.hours.detail ? ` · ${selected.hours.detail}` : ""}</p>}
      <label>Dining style (optional)
        <select value={diningStyle} onChange={(event) => setDiningStyle(event.target.value)}>
          <option value="">Choose a style</option>
          {diningStyles.map((style) => <option key={style}>{style}</option>)}
        </select>
      </label>
      <label>Why should we go?<textarea value={reason} onChange={(event) => setReason(event.target.value)} /></label>
      <fieldset>
        <legend>How do you know it is Halaal?</legend>
        <div>
          {["Saw a certificate", "Owner told me", "Not sure"].map((option) => (
            <button type="button" className={halaalEvidence === option ? "selected" : ""} key={option} onClick={() => setHalaalEvidence(option)}>{option}</button>
          ))}
        </div>
      </fieldset>
      {message && <p role="status" className="suggest-message">{message}</p>}
      <button className={variant === "desktop" ? "action-full" : "mobile-share"} type="submit">Share this spot</button>
    </form>
  );

  if (variant === "mobile") {
    return (
      <div className="mobile-suggest-experience">
        <div className="mobile-photo-upload">{photo || "Google cover photo"}</div>
        {form}
      </div>
    );
  }

  return (
    <div className="suggest-layout">
      <div className="photo-upload">{photo || "Google cover photo"}</div>
      {form}
    </div>
  );
}
