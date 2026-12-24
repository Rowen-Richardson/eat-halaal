"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type ReportRow = { id: string; reason: string };

export default function StaffPage() {
  const router = useRouter();
  const supabase = createClient();
  const [reports, setReports] = useState<ReportRow[]>([]);

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push("/auth"); return; }
      const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", user.id);
      if (!roles?.some((row) => row.role === "staff" || row.role === "admin")) { router.push("/"); return; }
      const { data } = await supabase.from("reports").select("*").eq("status", "open");
      setReports(data ?? []);
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  async function handle(id: string, status: "resolved" | "dismissed") {
    await supabase.from("reports").update({ status }).eq("id", id);
    setReports((current) => current.filter((report) => report.id !== id));
  }

  return (
    <main className="staff-page">
      <h1>Reports</h1>
      {reports.map((report) => (
        <article key={report.id}>
          <p>{report.reason}</p>
          <button onClick={() => handle(report.id, "resolved")}>Resolve</button>
          <button onClick={() => handle(report.id, "dismissed")}>Dismiss</button>
        </article>
      ))}
    </main>
  );
}
