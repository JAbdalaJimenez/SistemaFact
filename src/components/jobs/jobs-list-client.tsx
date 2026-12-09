"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Briefcase, MapPin, Plus, FileText, Search, X } from "lucide-react";
import { formatCurrencyARS } from "@/lib/types";
import { ConvertQuoteButton } from "@/components/convert-quote-button";

export interface JobListItem {
  id: string;
  title: string;
  status: string;
  totalAmount: number;
  balanceDue: number;
  customer: {
    id: string;
    name: string;
    neighborhood: string;
    address: string;
  } | null;
}

export interface ConvertibleQuoteItem {
  id: string;
  title: string | null;
  totalAmount: number;
  status: string;
  customer: {
    name: string;
  } | null;
}

type JobFilterTab = "ALL" | "IN_PROGRESS" | "SCHEDULED" | "COMPLETED" | "BALANCE_DUE";

interface Props {
  jobs: JobListItem[];
  pendingQuotes: ConvertibleQuoteItem[];
}

export function JobsListClient({ jobs, pendingQuotes }: Props) {
  const [search, setSearch] = useState("");
  const [statusTab, setStatusTab] = useState<JobFilterTab>("ALL");

  const counts = useMemo(() => {
    let inProgress = 0;
    let scheduled = 0;
    let completed = 0;
    let balanceDue = 0;
    for (const j of jobs) {
      if (j.status === "IN_PROGRESS") inProgress += 1;
      else if (j.status === "SCHEDULED") scheduled += 1;
      else if (j.status === "COMPLETED") completed += 1;
      if (j.status !== "CANCELLED" && Number(j.balanceDue) > 0) balanceDue += 1;
    }
    return { all: jobs.length, inProgress, scheduled, completed, balanceDue };
  }, [jobs]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return jobs.filter((j) => {
      if (statusTab === "IN_PROGRESS" && j.status !== "IN_PROGRESS") return false;
      if (statusTab === "SCHEDULED" && j.status !== "SCHEDULED") return false;
      if (statusTab === "COMPLETED" && j.status !== "COMPLETED") return false;
      if (statusTab === "BALANCE_DUE" && (j.status === "CANCELLED" || Number(j.balanceDue) <= 0)) {
        return false;
      }
      if (!term) return true;
      return (
        j.title.toLowerCase().includes(term) ||
        (j.customer?.name && j.customer.name.toLowerCase().includes(term)) ||
        (j.customer?.neighborhood && j.customer.neighborhood.toLowerCase().includes(term)) ||
        (j.customer?.address && j.customer.address.toLowerCase().includes(term))
      );
    });
  }, [jobs, search, statusTab]);

  const PendingQuotesSection =
    pendingQuotes.length > 0 ? (
      <div className="bg-white rounded-2xl p-5 border border-obsidian-200 shadow-sm space-y-3">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-accent-warm">
            Conversión Directa a Obra
          </span>
          <h2 className="text-sm font-semibold text-oxford flex items-center gap-1.5 mt-0.5">
            <FileText className="w-4 h-4 text-accent-warm" />
            <span>Presupuestos Listos para Iniciar Obra ({pendingQuotes.length})</span>
          </h2>
        </div>

        <div className="divide-y divide-obsidian-200">
          {pendingQuotes.map((q) => (
            <div
              key={q.id}
              className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-oxford truncate">
                  {q.title || "Presupuesto Eléctrico"}
                </p>
                <p className="text-xs text-obsidian-600 truncate">
                  Cliente:{" "}
                  <strong className="text-oxford">{q.customer?.name || "Comitente"}</strong> •
                  Total:{" "}
                  <strong className="tabular-nums text-oxford">
                    {formatCurrencyARS(q.totalAmount)}
                  </strong>
                </p>
              </div>
              <div className="shrink-0">
                <ConvertQuoteButton quoteId={q.id} />
              </div>
            </div>
          ))}
        </div>
      </div>
    ) : null;

  if (jobs.length === 0) {
    return (
      <div className="space-y-4">
        <div className="bg-white rounded-2xl p-10 text-center border border-obsidian-200 shadow-sm space-y-3">
          <div className="w-12 h-12 rounded-xl bg-warning-50 border border-warning-100 text-accent-warm flex items-center justify-center mx-auto">
            <Briefcase className="w-6 h-6" strokeWidth={1.5} />
          </div>
          <h3 className="text-base font-semibold text-oxford">
            No hay órdenes de trabajo en curso
          </h3>
          <p className="text-xs text-obsidian-600 max-w-md mx-auto">
            Inicie una orden de trabajo a partir de cualquiera de sus presupuestos emitidos o cree un nuevo presupuesto técnico.
          </p>
          <div className="pt-2">
            <Link
              href="/quotes/new"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-oxford hover:bg-oxford-hover text-white text-xs font-medium rounded-xl shadow-sm"
            >
              <Plus className="w-4 h-4 text-accent" />
              <span>Emitir Nuevo Presupuesto</span>
            </Link>
          </div>
        </div>
        {PendingQuotesSection}
      </div>
    );
  }

  const tabs: Array<{ key: JobFilterTab; label: string; count: number }> = [
    { key: "ALL", label: "Todas", count: counts.all },
    { key: "IN_PROGRESS", label: "En Curso", count: counts.inProgress },
    { key: "BALANCE_DUE", label: "Con Saldo", count: counts.balanceDue },
    { key: "SCHEDULED", label: "Agendadas", count: counts.scheduled },
    { key: "COMPLETED", label: "Finalizadas", count: counts.completed },
  ];

  return (
    <div className="space-y-4">
      {/* BUSCADOR Y FILTROS */}
      <div className="bg-white rounded-2xl p-3.5 sm:p-4 border border-obsidian-200 shadow-sm flex flex-col lg:flex-row gap-3 lg:items-center lg:justify-between">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-obsidian-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            strokeWidth={1.6}
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar obra por título, cliente, dirección o barrio..."
            aria-label="Buscar órdenes de trabajo"
            className="w-full pl-9 pr-9 py-2 rounded-xl bg-obsidian-50 border border-obsidian-200 text-xs text-oxford placeholder:text-obsidian-400 focus:bg-white focus:border-oxford focus:outline-none"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Limpiar búsqueda"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-obsidian-400 hover:text-oxford"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 lg:pb-0">
          {tabs.map((tab) => {
            const active = statusTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusTab(tab.key)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap border transition-colors ${
                  active
                    ? "bg-oxford text-white border-oxford-800"
                    : "bg-obsidian-50 text-obsidian-600 border-obsidian-200 hover:text-oxford hover:bg-obsidian-100"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`ml-1.5 text-[10px] tabular-nums px-1.5 py-0.5 rounded ${
                    active ? "bg-oxford-800 text-accent" : "bg-white text-obsidian-500"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center border border-obsidian-200 shadow-sm space-y-2.5">
          <p className="text-sm font-semibold text-oxford">
            No se encontraron órdenes con ese criterio
          </p>
          <p className="text-xs text-obsidian-600">
            Modifique la búsqueda o seleccione otro estado operativo.
          </p>
          <div className="pt-1">
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setStatusTab("ALL");
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-obsidian-100 hover:bg-obsidian-200 text-xs font-medium text-oxford"
            >
              <X className="w-3.5 h-3.5" />
              <span>Ver todas las órdenes</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((job) => {
            const totalAmount = Number(job.totalAmount) || 0;
            const balanceDue = Number(job.balanceDue) || 0;
            const totalPaid = Math.max(0, totalAmount - balanceDue);
            const paidPercentage =
              totalAmount > 0 ? Math.min(100, Math.round((totalPaid / totalAmount) * 100)) : 100;

            const isCompleted = job.status === "COMPLETED";
            const isInProgress = job.status === "IN_PROGRESS";
            const isScheduled = job.status === "SCHEDULED";

            return (
              <Link
                key={job.id}
                href={`/jobs/${job.id}`}
                className="bg-white rounded-2xl p-5 border border-obsidian-200 shadow-sm hover:border-accent/50 block group"
              >
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-base font-semibold text-oxford group-hover:text-accent-warm transition-colors truncate max-w-full">
                        {job.title || "Orden de Trabajo Eléctrica"}
                      </h3>
                      <span
                        className={`text-[10px] font-medium px-2 py-0.5 rounded uppercase tracking-wider border ${
                          isCompleted
                            ? "bg-success-50 text-success border-success-100"
                            : isInProgress
                            ? "bg-obsidian-100 text-oxford border-obsidian-300"
                            : "bg-warning-50 text-warning border-warning-100"
                        }`}
                      >
                        {isCompleted
                          ? "Finalizado"
                          : isInProgress
                          ? "En Curso"
                          : isScheduled
                          ? "Agendado"
                          : "Cancelado"}
                      </span>
                    </div>

                    <p className="text-xs text-obsidian-600 mt-1 flex items-center gap-1.5 font-normal min-w-0">
                      <MapPin className="w-3.5 h-3.5 text-obsidian-400 shrink-0" strokeWidth={1.5} />
                      <span className="truncate">
                        {job.customer?.name || "Comitente"} •{" "}
                        {job.customer?.neighborhood || "Córdoba"} (
                        {job.customer?.address || "Domicilio en obra"})
                      </span>
                    </p>
                  </div>

                  <div className="sm:text-right shrink-0">
                    <span className="text-[10px] font-medium text-obsidian-600 uppercase tracking-wider">
                      Total Pactado
                    </span>
                    <p className="text-lg font-semibold text-oxford tabular-nums">
                      {formatCurrencyARS(totalAmount)}
                    </p>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-obsidian-200">
                  <div className="flex items-center justify-between text-xs mb-1.5 font-normal">
                    <span className="text-obsidian-600">
                      Cobrado:{" "}
                      <strong className="text-success tabular-nums font-semibold">
                        {formatCurrencyARS(totalPaid)}
                      </strong>{" "}
                      ({paidPercentage}%)
                    </span>
                    <span
                      className={
                        balanceDue > 0
                          ? "text-warning font-medium"
                          : "text-success font-medium"
                      }
                    >
                      Saldo:{" "}
                      <strong className="tabular-nums font-semibold">
                        {formatCurrencyARS(balanceDue)}
                      </strong>
                    </span>
                  </div>

                  <div className="w-full h-1.5 bg-obsidian-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        paidPercentage === 100
                          ? "bg-success"
                          : paidPercentage >= 50
                          ? "bg-oxford"
                          : "bg-warning"
                      }`}
                      style={{ width: `${paidPercentage}%` }}
                    />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {PendingQuotesSection}
    </div>
  );
}
