import Link from "next/link";
import { redirect } from "next/navigation";
import { Users, UserPlus } from "lucide-react";
import { getCustomers, getOrganization } from "@/lib/services";
import { getSession } from "@/lib/auth";
import { CustomersDirectoryClient } from "@/components/customers/customers-directory-client";

export const dynamic = "force-dynamic";

export default async function CustomersPage() {
  const session = await getSession();
  if (!session) redirect("/login?callbackUrl=/customers");
  const orgId = session.organizationId;
  const [customers, org] = await Promise.all([
    getCustomers(orgId),
    session.organization ? Promise.resolve(session.organization) : getOrganization(orgId),
  ]);

  const orgName = org.name || "ElectroCba";
  const orgSigner = org.legalName || orgName;

  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="text-[10px] font-medium uppercase tracking-wider text-accent-warm block">
            Padrón y Cartera de Comitentes
          </span>
          <h1 className="text-xl sm:text-2xl font-semibold text-oxford tracking-tight flex items-center gap-2">
            <Users className="w-5 h-5 text-accent-warm" strokeWidth={1.5} />
            <span>Directorio de Comitentes y Titulares</span>
          </h1>
          <p className="text-xs text-obsidian-600 font-normal">
            Base de clientes residenciales y comerciales en Córdoba Capital
          </p>
        </div>

        <Link
          href="/customers/new"
          className="bg-oxford hover:bg-oxford-hover text-white border border-oxford-800 font-medium text-xs sm:text-sm py-2.5 px-4 rounded-xl shadow-sm flex items-center justify-center gap-2 active:scale-95"
        >
          <UserPlus className="w-4 h-4 text-accent" strokeWidth={1.5} />
          <span>Nuevo Comitente</span>
        </Link>
      </div>

      <CustomersDirectoryClient
        customers={customers}
        orgName={orgName}
        orgSigner={orgSigner}
      />
    </div>
  );
}
