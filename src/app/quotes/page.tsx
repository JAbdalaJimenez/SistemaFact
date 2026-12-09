import Link from "next/link";
import { redirect } from "next/navigation";
import { FileText, Plus } from "lucide-react";
import { getQuotesList, getOrganization } from "@/lib/services";
import { getSession } from "@/lib/auth";
import { QuotesListClient } from "@/components/quotes/quotes-list-client";

export const dynamic = "force-dynamic";

export default async function QuotesListPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login?callbackUrl=/quotes");
  }
  const orgId = session.organizationId;
  const [quotes, org] = await Promise.all([
    getQuotesList(orgId),
    session.organization ? Promise.resolve(session.organization) : getOrganization(orgId),
  ]);

  const orgName = org.name || "ElectroCba";
  const orgSigner = org.legalName || orgName;
  const orgLicense =
    org.ersepLicenseNumber || org.ersepLicense || "Instalador Habilitado ERSeP";
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="text-[10px] font-medium uppercase tracking-wider text-accent-warm block">
            Gestión Comercial y Técnica
          </span>
          <h1 className="text-xl sm:text-2xl font-semibold text-oxford tracking-tight flex items-center gap-2">
            <FileText className="w-5 h-5 text-accent-warm" strokeWidth={1.5} />
            <span>Presupuestos y Expedientes Emitidos</span>
          </h1>
          <p className="text-xs text-obsidian-600 font-normal">
            Registro de propuestas formales, enlaces públicos con seña y seguimiento de estados
          </p>
        </div>

        <Link
          href="/quotes/new"
          className="bg-oxford hover:bg-oxford-hover text-white border border-oxford-800 font-medium text-xs sm:text-sm py-2.5 px-4 rounded-xl shadow-sm flex items-center justify-center gap-2 active:scale-95"
        >
          <Plus className="w-4 h-4 text-accent" strokeWidth={1.5} />
          <span>Emitir Presupuesto</span>
        </Link>
      </div>

      <QuotesListClient
        quotes={quotes}
        baseUrl={baseUrl}
        orgSigner={orgSigner}
        orgLicense={orgLicense}
      />
    </div>
  );
}
