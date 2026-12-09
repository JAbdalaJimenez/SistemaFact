import { cache } from "react";
import { cookies } from "next/headers";
import prisma from "./db";
import { createClient } from "@/lib/supabase/server";

export type AppUserRole = "SUPERADMIN" | "OWNER" | "MEMBER";

export interface SessionOrganizationSummary {
  id: string;
  name: string;
  legalName: string | null;
  ersepLicenseNumber: string | null;
  ersepLicense: string | null;
  legalAddress: string | null;
  address: string | null;
  vatCondition: string;
  taxCondition: string;
  logoUrl: string | null;
}

export interface SessionUser {
  id: string;
  userId: string;
  authUserId: string;
  name: string;
  email: string;
  role: AppUserRole;
  organizationId: string;
  organizationName: string;
  ersepLicense: string;
  organization?: SessionOrganizationSummary;
}

export class UnauthorizedError extends Error {
  status = 401;
  constructor(message = "No autenticado") {
    super(message);
    this.name = "UnauthorizedError";
  }
}

export class ForbiddenError extends Error {
  status = 403;
  constructor(message = "Sin permisos para acceder a este recurso") {
    super(message);
    this.name = "ForbiddenError";
  }
}

const SESSION_CACHE_TTL_MS = 120_000;
const SESSION_CACHE_MAX = 500;
const sessionCache = new Map<string, { session: SessionUser; expiresAt: number }>();

export function invalidateSessionCache() {
  sessionCache.clear();
}

async function getSbCookiesKey(): Promise<string> {
  try {
    const store = await cookies();
    return store
      .getAll()
      .filter((c) => c.name.startsWith("sb-"))
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((c) => `${c.name}=${c.value}`)
      .join(";");
  } catch {
    return "";
  }
}

const ORG_SELECT = {
  id: true,
  name: true,
  legalName: true,
  ersepLicenseNumber: true,
  ersepLicense: true,
  legalAddress: true,
  address: true,
  vatCondition: true,
  taxCondition: true,
  logoUrl: true,
} as const;

async function resolveSessionUncached(): Promise<SessionUser | null> {
  const isTest = process.env.NODE_ENV === "test";
  const cacheKey = !isTest ? await getSbCookiesKey() : "";

  if (cacheKey) {
    const hit = sessionCache.get(cacheKey);
    if (hit && hit.expiresAt > Date.now()) {
      return hit.session;
    }
    if (hit) {
      sessionCache.delete(cacheKey);
    }
  }

  try {
    const supabase = await createClient();
    const {
      data: { user: authUser },
      error,
    } = await supabase.auth.getUser();

    if (error || !authUser || !authUser.id) {
      return null;
    }

    const dbUser = await prisma.user.findUnique({
      where: { authUserId: authUser.id },
      include: {
        organization: { select: ORG_SELECT },
      },
    });

    if (!dbUser || !dbUser.organizationId || !dbUser.organization) {
      try {
        await supabase.auth.signOut();
      } catch {}
      return null;
    }

    const session: SessionUser = {
      id: dbUser.id,
      userId: dbUser.id,
      authUserId: authUser.id,
      email: dbUser.email,
      name: dbUser.name,
      role: dbUser.role as AppUserRole,
      organizationId: dbUser.organizationId,
      organizationName: dbUser.organization.name,
      ersepLicense:
        dbUser.organization.ersepLicenseNumber ||
        dbUser.organization.ersepLicense ||
        "Matrícula Habilitada ERSeP",
      organization: dbUser.organization,
    };

    if (cacheKey) {
      if (sessionCache.size >= SESSION_CACHE_MAX) {
        const oldestKey = sessionCache.keys().next().value;
        if (oldestKey) sessionCache.delete(oldestKey);
      }
      sessionCache.set(cacheKey, {
        session,
        expiresAt: Date.now() + SESSION_CACHE_TTL_MS,
      });
    }

    return session;
  } catch {
    return null;
  }
}

const resolveSessionCached = cache(resolveSessionUncached);

/**
 * Obtiene la sesión actual revalidando el token contra Supabase Auth (`getUser()`)
 * y buscando la fila `User` vinculada por `authUserId` en Prisma.
 * Deduplicado por request con React `cache()` y caché en memoria de 30s.
 */
export async function getSession(): Promise<SessionUser | null> {
  if (process.env.NODE_ENV === "test") {
    return resolveSessionUncached();
  }
  return resolveSessionCached();
}

/**
 * Exige una sesión válida vinculada a un User y Organization en Prisma.
 * Falla cerrado: sin sesión en Supabase Auth -> 401; sin fila/organización en Prisma -> 403.
 */
export async function requireSession(): Promise<SessionUser> {
  const isTest = process.env.NODE_ENV === "test";
  const cacheKey = !isTest ? await getSbCookiesKey() : "";

  if (cacheKey) {
    const hit = sessionCache.get(cacheKey);
    if (hit && hit.expiresAt > Date.now()) {
      return hit.session;
    }
    if (hit) {
      sessionCache.delete(cacheKey);
    }
  }

  const supabase = await createClient();
  const {
    data: { user: authUser },
    error,
  } = await supabase.auth.getUser();

  if (error || !authUser || !authUser.id) {
    throw new UnauthorizedError("Sesión no iniciada o expirada");
  }

  const dbUser = await prisma.user.findUnique({
    where: { authUserId: authUser.id },
    include: {
      organization: { select: ORG_SELECT },
    },
  });

  if (!dbUser || !dbUser.organizationId || !dbUser.organization) {
    try {
      await supabase.auth.signOut();
    } catch {}
    throw new ForbiddenError("Cuenta sin organización o perfil asignado en el sistema");
  }

  const session: SessionUser = {
    id: dbUser.id,
    userId: dbUser.id,
    authUserId: authUser.id,
    email: dbUser.email,
    name: dbUser.name,
    role: dbUser.role as AppUserRole,
    organizationId: dbUser.organizationId,
    organizationName: dbUser.organization.name,
    ersepLicense:
      dbUser.organization.ersepLicenseNumber ||
      dbUser.organization.ersepLicense ||
      "Matrícula Habilitada ERSeP",
    organization: dbUser.organization,
  };

  if (cacheKey) {
    if (sessionCache.size >= SESSION_CACHE_MAX) {
      const oldestKey = sessionCache.keys().next().value;
      if (oldestKey) sessionCache.delete(oldestKey);
    }
    sessionCache.set(cacheKey, {
      session,
      expiresAt: Date.now() + SESSION_CACHE_TTL_MS,
    });
  }

  return session;
}
