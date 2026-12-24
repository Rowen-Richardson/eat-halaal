"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function CertificatesPage() {
  const router = useRouter();
  const supabase = createClient();
  const [spotId, setSpotId] = useState("");
  const [spots, setSpots] = useState<{ id: string; name: string }[]>([]);
  const [certifier, setCertifier] = useState("");
  const [expiry, setExpiry] = useState("");
  const [document, setDocument] = useState<File | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push("/auth"); return; }
      const { data: claims } = await supabase.from("claims").select("spot_id").eq("claimant_id", user.id).eq("status", "approved");
      const ids = claims?.map((claim) => claim.spot_id) ?? [];
      if (!ids.length) { setMessage("Your approved claim is required before uploading a certificate."); return; }
      const { data } = await supabase.from("spots").select("id,name").in("id", ids);
      setSpots(data ?? []);
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setMessage("");
    const { data: { user } } = await supabase.auth.getUser();
    if (!user || !document || !spotId) return;
    const path = `${user.id}/${crypto.randomUUID()}-${document.name}`;
    const upload = await supabase.storage.from("certificates").upload(path, document);
    if (upload.error) { setMessage(upload.error.message); return; }
    const { error } = await supabase.from("certificates").insert({
      spot_id: spotId,
      uploader_id: user.id,
      certifier,
      document_path: path,
      expiry_date: expiry,
      date_checked: new Date().toISOString().slice(0, 10),
    });
    setMessage(error ? error.message : "Certificate submitted for approval.");
  }

  return (
    <main className="certificate-page">
      <h1>Upload certificate</h1>
      <form onSubmit={submit}>
        <label>Restaurant
          <select value={spotId} onChange={(event) => setSpotId(event.target.value)} required>
            <option value="">Choose a restaurant</option>
            {spots.map((spot) => <option key={spot.id} value={spot.id}>{spot.name}</option>)}
          </select>
        </label>
        <label>Certifier<input value={certifier} onChange={(event) => setCertifier(event.target.value)} required /></label>
        <label>Expiry date<input type="date" value={expiry} onChange={(event) => setExpiry(event.target.value)} required /></label>
        <label>Document<input type="file" onChange={(event) => setDocument(event.target.files?.[0] ?? null)} required /></label>
        <button type="submit">Submit certificate</button>
      </form>
      {message && <p role="status">{message}</p>}
    </main>
  );
}
