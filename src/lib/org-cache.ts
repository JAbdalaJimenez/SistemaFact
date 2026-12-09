import { unstable_cache, revalidateTag } from "next/cache";

export type OrgCacheScope = "dashboard" | "customers" | "quotes" | "jobs";

export function orgCacheTag(organizationId: string, scope: OrgCacheScope): string {
  return `org:${organizationId}:${scope}`;
}

/**
 * Envuelve una consulta multi-tenant en Data Cache de Next.js aislada estrictamente por `organizationId`.
 * En entorno de tests (`NODE_ENV === "test"`), ejecuta la función directamente sin cachear para respetar los mocks.
 */
export function withOrgCache<T>(
  organizationId: string,
  scope: OrgCacheScope,
  keySuffix: string,
  fetcher: () => Promise<T>,
  revalidateSeconds = 60
): Promise<T> {
  if (process.env.NODE_ENV === "test") {
    return fetcher();
  }

  const cachedFn = unstable_cache(
    fetcher,
    ["electrocba-org-data", scope, keySuffix, organizationId],
    {
      revalidate: revalidateSeconds,
      tags: [orgCacheTag(organizationId, scope)],
    }
  );

  return cachedFn();
}

export const PLATFORM_METRICS_CACHE_TAG = "platform:admin-metrics";

export function invalidatePlatformMetricsCache(): void {
  if (process.env.NODE_ENV === "test") return;
  try {
    revalidateTag(PLATFORM_METRICS_CACHE_TAG);
  } catch {
    // Ignorar fuera de un contexto de request de Next.js
  }
}

/**
 * Invalida de forma inmediata las entradas cacheadas de una organización tras cualquier mutación.
 */
export function invalidateOrgCache(
  organizationId: string,
  scopes: OrgCacheScope[]
): void {
  if (!organizationId || process.env.NODE_ENV === "test") {
    return;
  }

  for (const scope of scopes) {
    try {
      revalidateTag(orgCacheTag(organizationId, scope));
    } catch {
      // Ignorar si se invoca fuera de un contexto de request de Next.js (ej. scripts CLI)
    }
  }
  invalidatePlatformMetricsCache();
}
