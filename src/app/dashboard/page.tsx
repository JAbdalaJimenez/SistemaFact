import Link from "next/link";
import { redirect } from "next/navigation";
import {
  FileText,
  Briefcase,
  Plus,
  ArrowRight,
  Clock,
  ShieldCheck,
  UserPlus,
  MapPin,
  UserCog,
  Settings,
  BarChart3,
} from "lucide-react";
import { getDashboardMetrics, getOrganization } from "@/lib/services";
import { getSession } from "@/lib/auth";
import { formatCurrencyARS } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect("/login?callbackUrl=/dashboard");
  const orgId = session.organizationId;
  const [metrics, org] = await Promise.all([
    getDashboardMetrics(orgId),
    session.organization ? Promise.resolve(session.organization) : getOrganization(orgId),
  ]);

  const isSuperadmin = session.role === "SUPERADMIN";
  const licenseLabel =
    org.ersepLicenseNumber || org.ersepLicense || "Matrícula Habilitada ERSeP";
  const addressLabel = org.legalAddress || org.address || "Córdoba Capital";
  const vatLabel = org.vatCondition || org.taxCondition || "Monotributo - Servicios Técnicos";

  return (
    <div className="space-y-6 font-sans">
      {/* PANEL DE HABILITACIÓN INSTITUCIONAL - CORPORATE AUTHORITY */}
      <div className="bg-oxford rounded-2xl p-6 text-white shadow-sm border border-oxford-800 relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-accent-warm via-accent to-accent-warm" />

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
          <div className="space-y-2 min-w-0">
            <div className="flex items-center flex-wrap gap-2">
              <span className="bg-oxford-800 border border-accent/40 text-accent text-[10px] font-semibold px-2.5 py-0.5 rounded tracking-wider uppercase flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-accent shrink-0" strokeWidth={1.5} />
                <span className="tabular-nums truncate">{licenseLabel}</span>
              </span>
              <span className="text-[11px] text-obsidian-400 font-medium">
                Jurisdicción Córdoba Capital
              </span>
            </div>

            <div className="flex items-center gap-3.5 pt-1 min-w-0">
              <div className="w-12 h-12 rounded-xl bg-oxford-800 border border-accent/40 flex items-center justify-center p-1.5 shrink-0 shadow-inner overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={org.logoUrl || "/logo-icon.png"}
                  alt={org.name || "ElectroCba"}
                  width={40}
                  height={40}
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-white truncate">
                  {org.name}
                </h1>
                <p className="text-xs text-obsidian-400 flex items-center gap-1.5 font-normal mt-0.5 truncate">
                  <MapPin className="w-3.5 h-3.5 text-obsidian-400 shrink-0" strokeWidth={1.5} />
                  <span className="truncate">{addressLabel}</span>
                  <span className="text-obsidian-500">•</span>
                  <span className="truncate">{vatLabel}</span>
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2 sm:pt-0 border-t border-oxford-800 sm:border-t-0 shrink-0">
            {isSuperadmin && (
              <Link
                href="/dashboard/users"
                className="bg-accent hover:opacity-95 text-oxford font-semibold text-xs sm:text-sm py-2.5 px-3.5 rounded-xl flex items-center gap-1.5 shadow-sm active:scale-95"
              >
                <UserCog className="w-4 h-4" strokeWidth={2} />
                <span>Usuarios</span>
              </Link>
            )}
            {isSuperadmin && (
              <Link
                href="/admin/metrics"
                className="bg-oxford-800 hover:bg-oxford-700 text-white border border-accent/40 font-medium text-xs sm:text-sm py-2.5 px-3.5 rounded-xl flex items-center gap-1.5 active:scale-95"
              >
                <BarChart3 className="w-4 h-4 text-accent" strokeWidth={1.5} />
                <span>Métricas</span>
              </Link>
            )}
            <Link
              href="/dashboard/settings"
              className="bg-oxford-800 hover:bg-oxford-700 text-white border border-accent/40 font-medium text-xs sm:text-sm py-2.5 px-3.5 rounded-xl flex items-center gap-1.5 active:scale-95"
            >
              <Settings className="w-4 h-4 text-accent" strokeWidth={1.5} />
              <span>Ajustes</span>
            </Link>
            <Link
              href="/quotes/new"
              className="bg-accent hover:opacity-95 text-oxford font-semibold text-xs sm:text-sm py-2.5 px-4 rounded-xl shadow-sm flex items-center gap-1.5 active:scale-95"
            >
              <Plus className="w-4 h-4" strokeWidth={2} />
              <span>Nuevo Presupuesto</span>
            </Link>
            <Link
              href="/customers/new"
              className="bg-oxford-800 hover:bg-oxford-700 text-white border border-oxford-700 font-medium text-xs sm:text-sm py-2.5 px-3.5 rounded-xl flex items-center gap-1.5"
            >
              <UserPlus className="w-4 h-4" strokeWidth={1.5} />
              <span className="hidden sm:inline">Nuevo Cliente</span>
            </Link>
          </div>
        </div>
      </div>

      {/* ACCESOS RÁPIDOS EXCLUSIVOS SUPERADMIN */}
      {isSuperadmin && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl p-5 border border-accent/60 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center space-x-3.5 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-oxford flex items-center justify-center shrink-0 shadow-sm">
                <UserCog className="w-5 h-5 text-accent" strokeWidth={1.5} />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-bold text-oxford">
                    Administración de Usuarios
                  </span>
                  <span className="bg-accent text-oxford text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                    Superadmin
                  </span>
                </div>
                <p className="text-xs text-obsidian-600 mt-0.5">
                  Alta de titulares o técnicos, credenciales y gestión de roles.
                </p>
              </div>
            </div>
            <Link
              href="/dashboard/users"
              className="bg-oxford hover:bg-oxford-hover text-white font-semibold text-xs py-2.5 px-4 rounded-xl shadow-sm flex items-center justify-center gap-2 shrink-0 border border-oxford-800 active:scale-95"
            >
              <span>Usuarios</span>
              <ArrowRight className="w-3.5 h-3.5 text-accent" />
            </Link>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-accent/60 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center space-x-3.5 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-oxford flex items-center justify-center shrink-0 shadow-sm">
                <BarChart3 className="w-5 h-5 text-accent" strokeWidth={1.5} />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-bold text-oxford">Métricas de Plataforma</span>
                  <span className="bg-accent text-oxford text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                    Superadmin
                  </span>
                </div>
                <p className="text-xs text-obsidian-600 mt-0.5">
                  Electricistas activos, GMV presupuestado, conversión y rankings.
                </p>
              </div>
            </div>
            <Link
              href="/admin/metrics"
              className="bg-oxford hover:bg-oxford-hover text-white font-semibold text-xs py-2.5 px-4 rounded-xl shadow-sm flex items-center justify-center gap-2 shrink-0 border border-oxford-800 active:scale-95"
            >
              <span>Ver Métricas</span>
              <ArrowRight className="w-3.5 h-3.5 text-accent" />
            </Link>
          </div>
        </div>
      )}

      {/* MÉTRICAS DE CONTROL OPERATIVO */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* KPI 1: Saldo Pendiente */}
        <div className="bg-white rounded-2xl p-5 border border-obsidian-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-medium uppercase tracking-wider text-warning bg-warning-50 px-2 py-0.5 rounded border border-warning-100 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Cobranzas Pendientes</span>
              </span>
              <span className="text-[10px] font-medium uppercase tracking-wider text-obsidian-600">
                ARS
              </span>
            </div>
            <div className="mt-4">
              <h3 className="text-2xl sm:text-3xl font-semibold text-oxford tracking-tight tabular-nums">
                {formatCurrencyARS(metrics.balancePending)}
              </h3>
              <p className="text-xs text-obsidian-600 mt-1 font-normal">
                Saldos contractuales pendientes de liquidación
              </p>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-obsidian-200 flex items-center justify-between text-xs font-medium text-oxford">
            <Link href="/jobs" className="hover:underline flex items-center gap-1 text-oxford">
              <span>Auditar órdenes con saldo</span>
              <ArrowRight className="w-3.5 h-3.5 text-accent" strokeWidth={1.5} />
            </Link>
          </div>
        </div>

        {/* KPI 2: Presupuestos en Curso */}
        <div className="bg-white rounded-2xl p-5 border border-obsidian-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-medium uppercase tracking-wider text-oxford bg-obsidian-100 px-2 py-0.5 rounded border border-obsidian-200 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-accent-warm" strokeWidth={1.5} />
                <span>Expedientes en Evaluación</span>
              </span>
              <div className="w-6 h-6 rounded-md bg-obsidian-50 text-oxford border border-obsidian-200 flex items-center justify-center font-semibold text-xs tabular-nums">
                {metrics.quotesPending}
              </div>
            </div>
            <div className="mt-4">
              <h3 className="text-2xl sm:text-3xl font-semibold text-oxford tracking-tight tabular-nums">
                {metrics.quotesPending} propuestas
              </h3>
              <p className="text-xs text-obsidian-600 mt-1 font-normal">
                Emitidas y en espera de conformidad del comitente
              </p>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-obsidian-200 flex items-center justify-between text-xs font-medium text-oxford">
            <Link href="/quotes" className="hover:underline flex items-center gap-1 text-oxford">
              <span>Ver cartera de presupuestos</span>
              <ArrowRight className="w-3.5 h-3.5 text-accent" strokeWidth={1.5} />
            </Link>
          </div>
        </div>

        {/* KPI 3: Obras en Ejecución */}
        <div className="bg-white rounded-2xl p-5 border border-obsidian-200 shadow-sm flex flex-col justify-between sm:col-span-2 lg:col-span-1">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-medium uppercase tracking-wider text-success bg-success-50 px-2 py-0.5 rounded border border-success-100 flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Obras en Ejecución</span>
              </span>
              <div className="w-6 h-6 rounded-md bg-success-50 text-success border border-success-100 flex items-center justify-center font-semibold text-xs tabular-nums">
                {metrics.activeJobsWeek}
              </div>
            </div>
            <div className="mt-4">
              <h3 className="text-2xl sm:text-3xl font-semibold text-oxford tracking-tight tabular-nums">
                {metrics.activeJobsWeek} activas
              </h3>
              <p className="text-xs text-obsidian-600 mt-1 font-normal">
                Cronograma técnico en curso bajo Norma AEA
              </p>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-obsidian-200 flex items-center justify-between text-xs font-medium text-success">
            <Link href="/jobs" className="hover:underline flex items-center gap-1">
              <span>Inspeccionar cronograma</span>
              <ArrowRight className="w-3.5 h-3.5 text-success" strokeWidth={1.5} />
            </Link>
          </div>
        </div>
      </div>

      {/* ACCIONES RÁPIDAS MOBILE */}
      <div className="bg-white rounded-2xl p-3 border border-obsidian-200 shadow-sm flex items-center justify-around sm:hidden">
        <Link
          href="/quotes/new"
          className="flex flex-col items-center text-center p-2 rounded-xl"
        >
          <div className="w-10 h-10 rounded-xl bg-oxford text-white flex items-center justify-center mb-1">
            <Plus className="w-5 h-5 text-accent" strokeWidth={1.5} />
          </div>
          <span className="text-xs font-medium text-oxford">Presupuestar</span>
        </Link>
        <Link
          href="/customers/new"
          className="flex flex-col items-center text-center p-2 rounded-xl"
        >
          <div className="w-10 h-10 rounded-xl bg-white text-oxford border border-obsidian-200 flex items-center justify-center mb-1">
            <UserPlus className="w-5 h-5" strokeWidth={1.5} />
          </div>
          <span className="text-xs font-medium text-oxford">Cliente</span>
        </Link>
        <Link href="/jobs" className="flex flex-col items-center text-center p-2 rounded-xl">
          <div className="w-10 h-10 rounded-xl bg-white text-oxford border border-obsidian-200 flex items-center justify-center mb-1">
            <Briefcase className="w-5 h-5 text-accent-warm" strokeWidth={1.5} />
          </div>
          <span className="text-xs font-medium text-oxford">Órdenes</span>
        </Link>
      </div>

      {/* EXPEDIENTES Y ACTIVIDAD RECIENTE */}
      <div className="bg-white rounded-2xl border border-obsidian-200 shadow-sm overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-obsidian-200 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-oxford">
              Registro de Expedientes y Actividad
            </h2>
            <p className="text-xs text-obsidian-600 font-normal">
              Historial de movimientos formales, certificaciones y actas técnicas
            </p>
          </div>
          <Link
            href="/quotes"
            className="text-xs font-medium text-oxford hover:underline flex items-center gap-1 shrink-0"
          >
            <span>Ver listado completo</span>
            <ArrowRight className="w-3.5 h-3.5 text-accent" strokeWidth={1.5} />
          </Link>
        </div>

        <div className="divide-y divide-obsidian-200">
          {metrics.recentActivity.length === 0 ? (
            <div className="p-8 text-center text-obsidian-600 text-sm">
              No hay actividad reciente registrada en el libro de actas.
            </div>
          ) : (
            metrics.recentActivity.map((item) => {
              const isJob = item.type === "job";
              return (
                <Link
                  key={`${item.type}-${item.id}`}
                  href={item.link}
                  className="p-4 sm:px-5 hover:bg-obsidian-50 flex items-center justify-between gap-3 block"
                >
                  <div className="flex items-center space-x-3.5 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border ${
                        isJob
                          ? "bg-success-50 text-success border-success-100"
                          : "bg-oxford text-white border-oxford-800"
                      }`}
                    >
                      {isJob ? (
                        <Briefcase className="w-4 h-4 text-success" strokeWidth={1.5} />
                      ) : (
                        <FileText className="w-4 h-4 text-accent" strokeWidth={1.5} />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-oxford truncate">{item.title}</p>
                      <p className="text-xs text-obsidian-600 truncate font-normal">
                        Comitente:{" "}
                        <span className="text-oxford font-medium">{item.customer}</span>
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-sm font-semibold text-oxford tabular-nums">
                      {formatCurrencyARS(item.amount)}
                    </p>
                    <span
                      className={`inline-block text-[10px] font-medium px-2 py-0.5 rounded uppercase mt-0.5 border ${
                        item.status === "APPROVED" || item.status === "COMPLETED"
                          ? "bg-success-50 text-success border-success-100"
                          : item.status === "IN_PROGRESS"
                          ? "bg-obsidian-100 text-oxford border-obsidian-300"
                          : item.status === "SENT" || item.status === "SCHEDULED"
                          ? "bg-warning-50 text-warning border-warning-100"
                          : "bg-obsidian-50 text-obsidian-600 border-obsidian-200"
                      }`}
                    >
                      {item.status === "APPROVED"
                        ? "Aprobado"
                        : item.status === "COMPLETED"
                        ? "Finalizado"
                        : item.status === "IN_PROGRESS"
                        ? "En Curso"
                        : item.status === "SENT"
                        ? "Enviado"
                        : item.status === "SCHEDULED"
                        ? "Agendado"
                        : "Borrador"}
                    </span>
                  </div>
                </Link>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
