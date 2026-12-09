"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { FileText, Plus, MessageCircle, Eye, Search, X } from "lucide-react";
import { formatCurrencyARS, formatPhoneForWhatsApp } from "@/lib/types";
import { ConvertQuoteButton } from "@/components/convert-quote-button";

export interface QuoteSummaryItem {
  id: string;
  publicToken: string;
  quoteNumber: string | null;
  title: string | null;
  status: string;
  totalAmount: number;
  itemsCount: number;
  customer: {
    id: string;
    name: string;
    phone: string;
    neighborhood: string;
  } | null;
  job: {
    id: string;
    status: string;
  } | null;
}

type QuoteFilterTab = "ALL" | "PENDING" | "APPROVED" | "DRAFT";

interface Props {
  quotes: QuoteSummaryItem[];
  baseUrl: string;
  orgSigner: string;
  orgLicense: string;
}

export function QuotesListClient({ quotes, baseUrl, orgSigner, orgLicense }: Props) {
  const [search, setSearch] = useState("");
  const [statusTab, setStatusTab] = useState<QuoteFilterTab>("ALL");

  const counts = useMemo(() => {
    let pending = 0;
    let approved = 0;
    let draft = 0;
    for (const q of quotes) {
      if (q.status === "APPROVED" || q.status === "CONVERTED") approved += 1;
      else if (q.status === "SENT") pending += 1;
      else if (q.status === "DRAFT") draft += 1;
    }
    return { all: quotes.length, pending, approved, draft };
  }, [quotes]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return quotes.filter((q) => {
      if (statusTab === "APPROVED" && q.status !== "APPROVED" && q.status !== "CONVERTED") {
        return false;
      }
      if (statusTab === "PENDING" && q.status !== "SENT") {
        return false;
      }
      if (statusTab === "DRAFT" && q.status !== "DRAFT") {
        return false;
      }
      if (!term) return true;
      return (
        (q.title && q.title.toLowerCase().includes(term)) ||
        (q.quoteNumber && q.quoteNumber.toLowerCase().includes(term)) ||
        (q.customer?.name && q.customer.name.toLowerCase().includes(term)) ||
        (q.customer?.neighborhood && q.customer.neighborhood.toLowerCase().includes(term)) ||
        q.publicToken.toLowerCase().includes(term)
      );
    });
  }, [quotes, search, statusTab]);

  if (quotes.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-12 text-center border border-obsidian-200 shadow-sm space-y-3">
        <div className="w-12 h-12 rounded-xl bg-warning-50 border border-warning-100 text-accent-warm flex items-center justify-center mx-auto">
          <FileText className="w-6 h-6" strokeWidth={1.5} />
        </div>
        <h3 className="text-base font-semibold text-oxford">No hay presupuestos emitidos aún</h3>
        <p className="text-xs text-obsidian-600 max-w-sm mx-auto">
          Cree su primer presupuesto formal con discriminación de mano de obra, insumos normalizados IRAM y seña del 50%.
        </p>
        <div className="pt-2">
          <Link
            href="/quotes/new"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-oxford hover:bg-oxford-hover text-white text-xs font-medium rounded-xl shadow-sm"
          >
            <Plus className="w-4 h-4 text-accent" />
            <span>Emitir Primer Presupuesto</span>
          </Link>
        </div>
      </div>
    );
  }

  const tabs: Array<{ key: QuoteFilterTab; label: string; count: number }> = [
    { key: "ALL", label: "Todos", count: counts.all },
    { key: "PENDING", label: "Pendientes", count: counts.pending },
    { key: "APPROVED", label: "Aprobados / En Obra", count: counts.approved },
    ...(counts.draft > 0 ? [{ key: "DRAFT" as const, label: "Borradores", count: counts.draft }] : []),
  ];

  return (
    <div className="space-y-4">
      {/* BUSCADOR Y PESTAÑAS DE ESTADO */}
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
            placeholder="Buscar por título, cliente, barrio o código..."
            aria-label="Buscar presupuestos"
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
            No hay presupuestos que coincidan con el filtro actual
          </p>
          <p className="text-xs text-obsidian-600">
            Pruebe otro término de búsqueda o seleccione otra categoría de estado.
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
              <span>Ver todos los presupuestos</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((q) => {
            const safeToken = q.publicToken || q.id || "";
            const publicUrl = safeToken ? `/p/${safeToken}` : "#";
            const customerName = q.customer?.name || "Comitente General";
            const customerPhone = q.customer?.phone || "";
            const customerNeighborhood = q.customer?.neighborhood
              ? ` (${q.customer.neighborhood})`
              : "";
            const waPhone = customerPhone ? formatPhoneForWhatsApp(customerPhone) : "";
            const waMessage = `Estimado/a ${customerName}:\n\nLe remitimos el enlace oficial correspondiente a su presupuesto formal (${
              q.title || "Servicios Técnicos Especializados"
            }):\n${baseUrl}${publicUrl}\n\nAtentamente,\n${orgSigner} (${orgLicense}).`;
            const waUrl = waPhone
              ? `https://wa.me/${waPhone}?text=${encodeURIComponent(waMessage)}`
              : `https://wa.me/?text=${encodeURIComponent(waMessage)}`;

            const isApproved = q.status === "APPROVED" || q.status === "CONVERTED";
            const isSent = q.status === "SENT";
            const tokenPreview = safeToken
              ? safeToken.length >= 8
                ? safeToken.slice(0, 8)
                : safeToken
              : "S/D";

            return (
              <div
                key={q.id}
                className="bg-white rounded-2xl p-5 border border-obsidian-200 shadow-sm hover:border-accent/50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base font-semibold text-oxford truncate max-w-full">
                      {q.title || "Presupuesto Eléctrico"}
                    </h3>
                    <span
                      className={`text-[10px] font-medium px-2 py-0.5 rounded uppercase tracking-wider border ${
                        isApproved
                          ? "bg-success-50 text-success border-success-100"
                          : isSent
                          ? "bg-warning-50 text-warning border-warning-100"
                          : "bg-obsidian-50 text-obsidian-600 border-obsidian-200"
                      }`}
                    >
                      {q.status === "APPROVED"
                        ? "Aprobado"
                        : q.status === "CONVERTED"
                        ? "En Obra"
                        : q.status === "SENT"
                        ? "Enviado / Pendiente"
                        : "Borrador"}
                    </span>
                  </div>

                  <div className="mt-1 flex items-center gap-3 text-xs text-obsidian-600 flex-wrap font-normal">
                    <span className="truncate">
                      Comitente:{" "}
                      <strong className="text-oxford font-medium">{customerName}</strong>
                      {customerNeighborhood}
                    </span>
                    <span>•</span>
                    <span className="tabular-nums">{q.itemsCount} partidas</span>
                    <span>•</span>
                    <span className="font-mono text-[11px] text-obsidian-400">
                      Token: {tokenPreview}...
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pt-3 sm:pt-0 border-t border-obsidian-200 sm:border-t-0">
                  <div className="text-left sm:text-right">
                    <span className="text-[10px] font-medium text-obsidian-600 uppercase tracking-wider">
                      Monto Total
                    </span>
                    <p className="text-lg font-semibold text-oxford tabular-nums">
                      {formatCurrencyARS(q.totalAmount)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <ConvertQuoteButton
                      quoteId={q.id}
                      isConverted={isApproved}
                      existingJobId={q.job?.id || null}
                    />

                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Compartir por WhatsApp"
                      className="p-2.5 rounded-lg bg-white hover:bg-obsidian-50 border border-obsidian-200 text-success hover:text-success-700 shadow-sm"
                    >
                      <MessageCircle className="w-4 h-4" strokeWidth={1.5} />
                    </a>

                    <Link
                      href={publicUrl}
                      prefetch={false}
                      target="_blank"
                      className="bg-oxford hover:bg-oxford-hover text-white font-medium text-xs py-2 px-3.5 rounded-lg flex items-center gap-1.5 shadow-sm border border-oxford-800"
                    >
                      <Eye className="w-3.5 h-3.5 text-accent" strokeWidth={1.5} />
                      <span>Ficha Técnica</span>
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
