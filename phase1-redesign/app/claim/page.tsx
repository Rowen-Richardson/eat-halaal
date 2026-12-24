"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Spot = { id: string; name: string; city: string | null };

export default function ClaimPage() {
  const router = useRouter();
  const supabase = createClient();
  const [spots, setSpots] = useState<Spot[]>([]);
  const [spotId, setSpotId] = useState("");
  const [newName, setNewName] = useState("");
  const [newCity, setNewCity] = useState("");
  const [contactName, setContactName] = useState("");
  const [position, setPosition] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [approved, setApproved] = useState(false);

  async function checkApproval() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data } = await supabase.from("claims").select("status").eq("claimant_id", user.id).eq("status", "approved").limit(1);
    setApproved((data?.length ?? 0) > 0);
  }

  useEffect(() => {
    supabase.from("spots").select("id,name,city").order("name").then(({ data }) => setSpots(data ?? []));
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) router.push("/auth");
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setMessage("");
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return router.push("/auth");

    let selectedSpot = spotId;
    if (!selectedSpot) {
      const { data, error } = await supabase.from("spots").insert({
        name: newName,
        city: newCity,
        listing_status: "suggested",
        suggested_by: user.id,
      }).select("id").single();
      if (error) { setMessage(error.message); return; }
      selectedSpot = data.id;
    }

    const { error } = await supabase.from("claims").insert({
      spot_id: selectedSpot,
      claimant_id: user.id,
      status: "pending",
      contact_name: contactName,
      position,
      phone,
    });
    setMessage(error ? error.message : "Your claim is pending.");
  }

  return (
    <main className="claim-page">
      <h1>Claim a restaurant</h1>
      <form onSubmit={submit}>
        <label>Find the restaurant
          <select value={spotId} onChange={(event) => setSpotId(event.target.value)}>
            <option value="">Add a restaurant instead</option>
            {spots.map((spot) => <option value={spot.id} key={spot.id}>{spot.name}{spot.city ? ` · ${spot.city}` : ""}</option>)}
          </select>
        </label>
        {!spotId && (
          <>
            <label>Restaurant name<input value={newName} onChange={(event) => setNewName(event.target.value)} required /></label>
            <label>City<input value={newCity} onChange={(event) => setNewCity(event.target.value)} required /></label>
          </>
        )}
        <label>Your name<input value={contactName} onChange={(event) => setContactName(event.target.value)} required /></label>
        <label>Position<input value={position} onChange={(event) => setPosition(event.target.value)} required /></label>
        <label>Phone number<input value={phone} onChange={(event) => setPhone(event.target.value)} required /></label>
        <button type="submit">Submit claim</button>
      </form>
      {message && <p role="status">{message}</p>}
      <button type="button" onClick={checkApproval}>Check claim approval</button>
      {approved && <a className="certificate-link" href="/certificates">Upload a certificate</a>}
    </main>
  );
}
