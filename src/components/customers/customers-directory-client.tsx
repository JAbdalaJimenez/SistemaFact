"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Users,
  UserPlus,
  Phone,
  MapPin,
  MessageCircle,
  FilePlus,
  Search,
  X,
} from "lucide-react";
import { formatPhoneForWhatsApp } from "@/lib/types";

export interface CustomerListItem {
  id: string;
  name: string;
  phone: string;
  address: string;
  neighborhood: string;
  notes: string | null;
}

interface Props {
  customers: CustomerListItem[];
  orgName: string;
  orgSigner: string;
}

export function CustomersDirectoryClient({ customers, orgName, orgSigner }: Props) {
  const [search, setSearch] = useState("");
  const [neighborhoodFilter, setNeighborhoodFilter] = useState("ALL");

  const neighborhoods = useMemo(() => {
    const counts = new Map<string, number>();
    for (const c of customers) {
      const key = (c.neighborhood || "Sin barrio").trim();
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [customers]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return customers.filter((c) => {
      if (
        neighborhoodFilter !== "ALL" &&
        (c.neighborhood || "Sin barrio").trim() !== neighborhoodFilter
      ) {
        return false;
      }
      if (!term) return true;
      return (
        c.name.toLowerCase().includes(term) ||
        c.phone.toLowerCase().includes(term) ||
        c.address.toLowerCase().includes(term) ||
        c.neighborhood.toLowerCase().includes(term) ||
        (c.notes && c.notes.toLowerCase().includes(term))
      );
    });
  }, [customers, search, neighborhoodFilter]);

  if (customers.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-12 text-center border border-obsidian-200 shadow-sm space-y-3">
        <div className="w-12 h-12 rounded-xl bg-warning-50 border border-warning-100 text-accent-warm flex items-center justify-center mx-auto">
          <Users className="w-6 h-6" strokeWidth={1.5} />
        </div>
        <h3 className="text-base font-semibold text-oxford">No hay comitentes registrados aún</h3>
        <p className="text-xs text-obsidian-600 max-w-sm mx-auto">
          Registre los datos de sus comitentes para emitir presupuestos técnicos reglamentarios en Córdoba Capital.
        </p>
        <div className="pt-2">
          <Link
            href="/customers/new"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-oxford hover:bg-oxford-hover text-white text-xs font-medium rounded-xl shadow-sm transition-all"
          >
            <UserPlus className="w-4 h-4 text-accent" />
            <span>Registrar Primer Comitente</span>
          </Link>
        </div>
      </div>
    );
  }

  const hasActiveFilter = search.trim().length > 0 || neighborhoodFilter !== "ALL";

  return (
    <div className="space-y-4">
      {/* BARRA DE BÚSQUEDA Y FILTRO POR BARRIO */}
      <div className="bg-white rounded-2xl p-3.5 sm:p-4 border border-obsidian-200 shadow-sm flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-obsidian-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            strokeWidth={1.6}
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre, teléfono, dirección o barrio..."
            aria-label="Buscar comitentes"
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

        <div className="flex items-center gap-2.5 shrink-0">
          <select
            value={neighborhoodFilter}
            onChange={(e) => setNeighborhoodFilter(e.target.value)}
            aria-label="Filtrar por barrio"
            className="py-2 px-3 rounded-xl bg-obsidian-50 border border-obsidian-200 text-xs font-medium text-oxford focus:bg-white focus:border-oxford focus:outline-none max-w-[200px] truncate"
          >
            <option value="ALL">Todos los barrios ({customers.length})</option>
            {neighborhoods.map(([name, count]) => (
              <option key={name} value={name}>
                {name} ({count})
              </option>
            ))}
          </select>

          <span className="text-[11px] font-medium text-obsidian-500 tabular-nums whitespace-nowrap">
            {filtered.length} de {customers.length}
          </span>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center border border-obsidian-200 shadow-sm space-y-2.5">
          <p className="text-sm font-semibold text-oxford">
            No se encontraron comitentes con ese criterio
          </p>
          <p className="text-xs text-obsidian-600">
            Verifique el término ingresado o restablezca los filtros aplicados.
          </p>
          {hasActiveFilter && (
            <div className="pt-1">
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setNeighborhoodFilter("ALL");
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-obsidian-100 hover:bg-obsidian-200 text-xs font-medium text-oxford"
              >
                <X className="w-3.5 h-3.5" />
                <span>Limpiar filtros</span>
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((c) => {
            const waPhone = formatPhoneForWhatsApp(c.phone);
            const waUrl = `https://wa.me/${waPhone}?text=${encodeURIComponent(
              `Estimado/a ${c.name}, le saluda ${orgSigner} de ${orgName} en referencia a los servicios técnicos solicitados.`
            )}`;

            return (
              <div
                key={c.id}
                className="bg-white rounded-2xl p-5 border border-obsidian-200 shadow-sm hover:border-accent/50 flex flex-col justify-between min-w-0"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-base font-semibold text-oxford truncate">{c.name}</h3>
                      <span className="inline-block text-[10px] font-medium uppercase tracking-wider bg-obsidian-50 text-accent-warm px-2 py-0.5 rounded mt-1 border border-obsidian-200 truncate max-w-full">
                        Barrio: {c.neighborhood}
                      </span>
                    </div>
                    <div className="w-8 h-8 rounded-lg bg-oxford text-accent font-semibold text-xs flex items-center justify-center shrink-0 border border-oxford-800">
                      {c.name.slice(0, 2).toUpperCase()}
                    </div>
                  </div>

                  <div className="mt-3 space-y-1.5 text-xs text-obsidian-600 font-normal">
                    <p className="flex items-center gap-1.5 min-w-0">
                      <MapPin className="w-3.5 h-3.5 text-obsidian-400 shrink-0" strokeWidth={1.5} />
                      <span className="truncate">{c.address}</span>
                    </p>
                    <p className="flex items-center gap-1.5 tabular-nums">
                      <Phone className="w-3.5 h-3.5 text-obsidian-400 shrink-0" strokeWidth={1.5} />
                      <span className="truncate">{c.phone}</span>
                    </p>
                    {c.notes && (
                      <p className="text-[11px] text-obsidian-600 bg-obsidian-50 p-2.5 rounded-lg border border-obsidian-200 mt-2 leading-relaxed break-words line-clamp-3">
                        {c.notes}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-obsidian-200 flex items-center gap-2">
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 bg-success hover:bg-success-700 text-white font-medium text-xs py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    <MessageCircle className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>WhatsApp</span>
                  </a>
                  <Link
                    href={`/quotes/new?customerId=${c.id}`}
                    className="bg-oxford hover:bg-oxford-hover text-white font-medium text-xs py-2 px-3 rounded-lg flex items-center justify-center gap-1 border border-oxford-800"
                  >
                    <FilePlus className="w-3.5 h-3.5 text-accent" strokeWidth={1.5} />
                    <span>Presupuestar</span>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
