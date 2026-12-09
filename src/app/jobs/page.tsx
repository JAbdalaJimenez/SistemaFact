import Link from "next/link";
import { redirect } from "next/navigation";
import { Briefcase, Plus } from "lucide-react";
import { getJobsList, getConvertibleQuotes } from "@/lib/services";
import { getSession } from "@/lib/auth";
import { JobsListClient } from "@/components/jobs/jobs-list-client";

export const dynamic = "force-dynamic";

export default async function JobsListPage() {
  const session = await getSession();
  if (!session) redirect("/login?callbackUrl=/jobs");
  const [jobs, pendingQuotes] = await Promise.all([
    getJobsList(session.organizationId),
    getConvertibleQuotes(session.organizationId),
  ]);

  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="text-[10px] font-medium uppercase tracking-wider text-accent-warm block">
            Ejecución y Cronograma de Obras
          </span>
          <h1 className="text-xl sm:text-2xl font-semibold text-oxford tracking-tight flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-accent-warm" strokeWidth={1.5} />
            <span>Órdenes de Trabajo y Cobranzas</span>
          </h1>
          <p className="text-xs text-obsidian-600 font-normal">
            Seguimiento de obras eléctricas, estados técnicos y control de saldos pendientes
          </p>
        </div>

        <Link
          href="/quotes/new"
          className="bg-oxford hover:bg-oxford-hover text-white border border-oxford-800 font-medium text-xs sm:text-sm py-2.5 px-4 rounded-xl shadow-sm flex items-center justify-center gap-2 active:scale-95"
        >
          <Plus className="w-4 h-4 text-accent" strokeWidth={1.5} />
          <span>Nueva Obra / Presupuesto</span>
        </Link>
      </div>

      <JobsListClient jobs={jobs} pendingQuotes={pendingQuotes} />
    </div>
  );
}
