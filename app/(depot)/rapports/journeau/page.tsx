import Link from "next/link";

import { apiGet } from "@/lib/api";
import { requireSession } from "@/lib/auth";
import type { DailyJournalData, Site } from "@/lib/types";
import { formatFCFA } from "@/components/ui";
import SitePicker from "@/components/site-picker";
import JournalNav from "@/components/journal-nav";
import {Download} from "lucide-react";

const SECTIONS = [
  { id: "production", label: "Production" },
  { id: "rafraichissement", label: "Rafraîchissement" },
  { id: "patisserie", label: "Pâtisserie" },
  { id: "glacier", label: "Glacier" },
  { id: "recap", label: "Récapitulatif" },
];

export default async function JourneauAdminHomePage({
  searchParams,
}: {
  searchParams: Promise<{ site_id?: string; date?: string }>;
}) {
  await requireSession();
  const sp = await searchParams;
  const sites = await apiGet<Site[]>("/sites");
  const siteId = sp.site_id ? Number(sp.site_id) : undefined;
  if (!siteId) {
    return <SitePicker sites={sites} path="/rapports/journeau" />;
  }
  const date = sp.date ?? new Date().toISOString().slice(0, 10);
  const journal = await apiGet<DailyJournalData>(`/daily-journals/${siteId}/${date}`).catch(() => null);
  const siteName = sites.find((s) => s.id === siteId)?.name ?? "Dépôt";
  const exportUrl = (format: "xlsx" | "pdf") =>
      `/api/export/daily-journal?site_id=${siteId}&date=${date}&format=${format}`;

  if (!journal) {
    return (
      <div className="space-y-4">
        <h1 className="text-lg font-semibold">Journal Quotidien (lecture) — {siteName} · {date}</h1>
        <JournalNav basePath="/rapports/journeau" />
        <div className="p-8 text-center text-slate-500 bg-white rounded-lg border">
          Aucune donnée pour cette date.
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {SECTIONS.map((s) => (
              <Link key={s.id} href={`/rapports/journeau/${s.id}?site_id=${siteId}&date=${date}`} className="p-4 bg-white rounded-lg border hover:border-slate-400 text-sm font-medium text-center">
              {s.label}
            </Link>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Journal Quotidien (lecture) — {siteName} · {date}</h1>
      <div className="flex gap-2">
        {journal.id ? (
            <>
              <a href={exportUrl("xlsx")} className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5">
                <Download className="w-3.5 h-3.5" /> Excel
              </a>
              <a href={exportUrl("pdf")} className="bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5">
                <Download className="w-3.5 h-3.5" /> PDF
              </a>
            </>
        ) : (
            <>
                <span title="Enregistrez d'abord le journal" className="bg-slate-200 text-slate-400 px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 cursor-not-allowed">
                  <Download className="w-3.5 h-3.5" /> Excel
                </span>
              <span title="Enregistrez d'abord le journal" className="bg-slate-200 text-slate-400 px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 cursor-not-allowed">
                  <Download className="w-3.5 h-3.5" /> PDF
                </span>
            </>
        )}
      </div>
      <JournalNav basePath="/rapports/journeau" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-lg border p-4 space-y-2">
          <h2 className="text-sm font-semibold text-slate-700">Résumé rapide</h2>
          <div className="text-xs space-y-1">
            <div className="flex justify-between"><span>Production</span><strong>{journal.baguette_total} baguettes</strong></div>
            <div className="flex justify-between"><span>Client spécial</span><strong>{formatFCFA(journal.recette_client_special)}</strong></div>
            <div className="flex justify-between"><span>Pâtisseries</span><strong>{formatFCFA(journal.recette_patisseries)}</strong></div>
            <div className="flex justify-between"><span>Rafraîchissement</span><strong>{formatFCFA(journal.recette_frigo)}</strong></div>
            <div className="flex justify-between"><span>Glaces</span><strong>{formatFCFA(journal.total_glaces)}</strong></div>
            <div className="flex justify-between border-t pt-1"><span className="font-semibold">Total recette</span><strong>{formatFCFA(journal.total_recette)}</strong></div>
            <div className="flex justify-between"><span>Dépenses</span><strong className="text-red-600">- {formatFCFA(journal.total_depenses)}</strong></div>
            <div className="flex justify-between"><span className="font-semibold">Solde du jour</span><strong>{formatFCFA(journal.solde)}</strong></div>
          </div>
        </div>
        <div className="bg-white rounded-lg border p-4 space-y-2">
          <h2 className="text-sm font-semibold text-slate-700">Accès aux sections</h2>
          <div className="grid grid-cols-2 gap-2">
            {SECTIONS.map((s) => (
              <Link key={s.id} href={`/rapports/journeau/${s.id}?site_id=${siteId}&date=${date}`} className="p-3 bg-slate-50 rounded border hover:border-slate-400 text-xs font-medium text-center">
                {s.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
