"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type ClaimRow = { id: string; status: string; contact_name: string; position: string; phone: string; spots: { name: string }[] | null };
type CertificateRow = { id: string; status: string; certifier: string; expiry_date: string; document_path: string; spots: { name: string }[] | null };
type ReportRow = { id: string; reason: string };

export default function AdminPage() {
  const router = useRouter();
  const supabase = createClient();
  const [claims, setClaims] = useState<ClaimRow[]>([]);
  const [certificates, setCertificates] = useState<CertificateRow[]>([]);
  const [reports, setReports] = useState<ReportRow[]>([]);
  const [userId, setUserId] = useState("");
  const [role, setRole] = useState("staff");
  const [message, setMessage] = useState("");

  async function load() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { router.push("/auth"); return; }
    const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", user.id);
    if (!roles?.some((row) => row.role === "admin")) { router.push("/"); return; }
    const [claimData, certificateData, reportData] = await Promise.all([
      supabase.from("claims").select("id,status,contact_name,position,phone,spots(name)").eq("status", "pending"),
      supabase.from("certificates").select("id,status,certifier,expiry_date,document_path,spots(name)").eq("status", "pending"),
      supabase.from("reports").select("*").eq("status", "open"),
    ]);
    setClaims((claimData.data ?? []) as ClaimRow[]);
    setCertificates((certificateData.data ?? []) as CertificateRow[]);
    setReports((reportData.data ?? []) as ReportRow[]);
  }

  useEffect(() => {
    async function initialize() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push("/auth"); return; }
      const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", user.id);
      if (!roles?.some((row) => row.role === "admin")) { router.push("/"); return; }
      const [claimData, certificateData, reportData] = await Promise.all([
        supabase.from("claims").select("id,status,contact_name,position,phone,spots(name)").eq("status", "pending"),
        supabase.from("certificates").select("id,status,certifier,expiry_date,document_path,spots(name)").eq("status", "pending"),
        supabase.from("reports").select("*").eq("status", "open"),
      ]);
      setClaims((claimData.data ?? []) as ClaimRow[]);
      setCertificates((certificateData.data ?? []) as CertificateRow[]);
      setReports((reportData.data ?? []) as ReportRow[]);
    }
    void initialize();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function approveClaim(id: string, action: "approve" | "reject") {
    await supabase.rpc(action === "approve" ? "approve_claim" : "reject_claim", { p_claim_id: id });
    await load();
  }

  async function approveCertificate(id: string, action: "approve" | "reject") {
    await supabase.rpc(action === "approve" ? "approve_certificate" : "reject_certificate", { p_certificate_id: id });
    await load();
  }

  async function assignRole() {
    const { error } = await supabase.rpc("assign_user_role", { p_user_id: userId, p_role: role });
    setMessage(error ? error.message : "Role assigned.");
  }

  return (
    <main className="admin-page">
      <h1>Admin</h1>
      <section><h2>Claims</h2>{claims.map((claim) => (
        <article key={claim.id}>
          <h3>{claim.spots?.[0]?.name}</h3>
          <p>{claim.contact_name} · {claim.position} · {claim.phone}</p>
          <button onClick={() => approveClaim(claim.id, "approve")}>Approve</button>
          <button onClick={() => approveClaim(claim.id, "reject")}>Reject</button>
        </article>
      ))}</section>
      <section><h2>Certificates</h2>{certificates.map((certificate) => (
        <article key={certificate.id}>
          <h3>{certificate.spots?.[0]?.name} · {certificate.certifier}</h3>
          <p>Expires {certificate.expiry_date}</p>
          <button onClick={() => approveCertificate(certificate.id, "approve")}>Approve</button>
          <button onClick={() => approveCertificate(certificate.id, "reject")}>Reject</button>
        </article>
      ))}</section>
      <section><h2>Reports</h2>{reports.map((report) => <article key={report.id}><p>{report.reason}</p></article>)}</section>
      <section><h2>Assign staff or admin</h2>
        <label>User ID<input value={userId} onChange={(event) => setUserId(event.target.value)} /></label>
        <select value={role} onChange={(event) => setRole(event.target.value)}><option value="staff">Staff</option><option value="admin">Admin</option></select>
        <button onClick={assignRole}>Assign role</button>
        {message && <p role="status">{message}</p>}
      </section>
    </main>
  );
}
