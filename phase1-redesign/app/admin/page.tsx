"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type ClaimRow = { id: string; status: string; contact_name: string; position: string; phone: string; spots: { name: string } | null };
type CertificateRow = { id: string; status: string; certifier: string; expiry_date: string; document_path: string; spots: { name: string } | null };
type ReportRow = { id: string; reason: string };

export default function AdminPage() {
  const router = useRouter();
  const supabase = createClient();
  const [claims, setClaims] = useState<ClaimRow[]>([]);
  const [certificates, setCertificates] = useState<CertificateRow[]>([]);
  const [reports, setReports] = useState<ReportRow[]>([]);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("staff");
  const [message, setMessage] = useState("");
  const [certificateUrls, setCertificateUrls] = useState<Record<string, string>>({});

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
    if (claimData.error) setMessage(claimData.error.message);
    if (certificateData.error) setMessage(certificateData.error.message);
    if (reportData.error) setMessage(reportData.error.message);
    setClaims((claimData.data ?? []) as unknown as ClaimRow[]);
    setCertificates((certificateData.data ?? []) as unknown as CertificateRow[]);
    setReports((reportData.data ?? []) as ReportRow[]);
    const urls: Record<string, string> = {};
    for (const certificate of (certificateData.data ?? []) as unknown as CertificateRow[]) {
      const { data, error } = await supabase.storage.from("certificates").createSignedUrl(certificate.document_path, 300);
      if (error) setMessage(error.message);
      if (data?.signedUrl) urls[certificate.id] = data.signedUrl;
    }
    setCertificateUrls(urls);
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
      if (claimData.error) setMessage(claimData.error.message);
      if (certificateData.error) setMessage(certificateData.error.message);
      if (reportData.error) setMessage(reportData.error.message);
      setClaims((claimData.data ?? []) as unknown as ClaimRow[]);
      setCertificates((certificateData.data ?? []) as unknown as CertificateRow[]);
      setReports((reportData.data ?? []) as ReportRow[]);
      const urls: Record<string, string> = {};
      for (const certificate of (certificateData.data ?? []) as unknown as CertificateRow[]) {
        const { data, error } = await supabase.storage.from("certificates").createSignedUrl(certificate.document_path, 300);
        if (error) setMessage(error.message);
        if (data?.signedUrl) urls[certificate.id] = data.signedUrl;
      }
      setCertificateUrls(urls);
    }
    void initialize();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function approveClaim(id: string, action: "approve" | "reject") {
    const { error } = await supabase.rpc(action === "approve" ? "approve_claim" : "reject_claim", { p_claim_id: id });
    if (error) { setMessage(error.message); return; }
    await load();
  }

  async function approveCertificate(id: string, action: "approve" | "reject") {
    const { error } = await supabase.rpc(action === "approve" ? "approve_certificate" : "reject_certificate", { p_certificate_id: id });
    if (error) { setMessage(error.message); return; }
    await load();
  }

  async function changeRole(grant: boolean) {
    const { error } = await supabase.rpc("admin_set_role_by_email", { p_email: email, p_role: role, p_grant: grant });
    setMessage(error ? error.message : grant ? "Role assigned." : "Role removed.");
  }

  return (
    <main className="admin-page">
      <h1>Admin</h1>
      <section><h2>Claims</h2>{claims.map((claim) => (
        <article key={claim.id}>
          <h3>{claim.spots?.name}</h3>
          <p>{claim.contact_name} · {claim.position} · {claim.phone}</p>
          <button onClick={() => approveClaim(claim.id, "approve")}>Approve</button>
          <button onClick={() => approveClaim(claim.id, "reject")}>Reject</button>
        </article>
      ))}</section>
      <section><h2>Certificates</h2>{certificates.map((certificate) => (
        <article key={certificate.id}>
          <h3>{certificate.spots?.name} · {certificate.certifier}</h3>
          <p>Expires {certificate.expiry_date}</p>
          {certificateUrls[certificate.id] && <a href={certificateUrls[certificate.id]} target="_blank" rel="noreferrer">Open certificate</a>}
          <button onClick={() => approveCertificate(certificate.id, "approve")}>Approve</button>
          <button onClick={() => approveCertificate(certificate.id, "reject")}>Reject</button>
        </article>
      ))}</section>
      <section><h2>Reports</h2>{reports.map((report) => <article key={report.id}><p>{report.reason}</p></article>)}</section>
      <section><h2>Assign staff or admin</h2>
        <label>Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} /></label>
        <select value={role} onChange={(event) => setRole(event.target.value)}><option value="staff">Staff</option><option value="admin">Admin</option></select>
        <button onClick={() => changeRole(true)}>Assign role</button>
        <button onClick={() => changeRole(false)}>Remove role</button>
        {message && <p role="status">{message}</p>}
      </section>
    </main>
  );
}
