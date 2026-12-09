import { createServerClient } from "@supabase/ssr";
import { createClient as createSupabaseAdminClient, type SupabaseClient } from "@supabase/supabase-js";
import { type NextRequest, NextResponse } from "next/server";
import { publicEnv } from "@/lib/env.public";
import { env } from "@/lib/env";

let singletonAdmin: SupabaseClient | null = null;
function getMiddlewareAdmin(): SupabaseClient {
  if (!singletonAdmin) {
    singletonAdmin = createSupabaseAdminClient(
      env.NEXT_PUBLIC_SUPABASE_URL,
      env.SUPABASE_SERVICE_ROLE_KEY,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );
  }
  return singletonAdmin;
}

export interface MiddlewareAppUser {
  id: string;
  organizationId: string;
  role: "SUPERADMIN" | "OWNER" | "MEMBER";
}

export interface UpdateSessionResult {
  response: NextResponse;
  user: any;
  appUser: MiddlewareAppUser | null;
  dbError: boolean;
}

const SESSION_CACHE_TTL_MS = 120_000;
const SESSION_CACHE_MAX = 500;
const middlewareSessionCache = new Map<
  string,
  { user: any; appUser: MiddlewareAppUser; expiresAt: number }
>();

export function invalidateMiddlewareSessionCache(): void {
  middlewareSessionCache.clear();
}

function getSbCookieKey(request: NextRequest): string {
  return request.cookies
    .getAll()
    .filter((c) => c.name.startsWith("sb-"))
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((c) => `${c.name}=${c.value}`)
    .join(";");
}

export const createClient = (request: NextRequest) => {
  let supabaseResponse = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  let rotatedTokens = false;

  const supabase = createServerClient(
    publicEnv.NEXT_PUBLIC_SUPABASE_URL,
    publicEnv.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          if (cookiesToSet.length > 0) {
            rotatedTokens = true;
          }
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  return { supabase, getResponse: () => supabaseResponse, didRotateTokens: () => rotatedTokens };
};

export const updateSession = async (request: NextRequest): Promise<UpdateSessionResult> => {
  const isTest = process.env.NODE_ENV === "test";
  const cacheKey = !isTest ? getSbCookieKey(request) : "";

  if (cacheKey) {
    const hit = middlewareSessionCache.get(cacheKey);
    if (hit && hit.expiresAt > Date.now()) {
      return {
        response: NextResponse.next({
          request: { headers: request.headers },
        }),
        user: hit.user,
        appUser: hit.appUser,
        dbError: false,
      };
    }
    if (hit) {
      middlewareSessionCache.delete(cacheKey);
    }
  }

  const { supabase, getResponse, didRotateTokens } = createClient(request);

  // IMPORTANTE: supabase.auth.getUser() es obligatorio para que @supabase/ssr
  // refresque automáticamente los tokens expirados y persista las cookies de sesión.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !user.id) {
    return { response: getResponse(), user: null, appUser: null, dbError: false };
  }

  // Verificar que el usuario de Supabase Auth tenga fila User vinculada y organizationId en la DB.
  const supabaseAdmin = getMiddlewareAdmin();

  const { data: dbUser, error: dbError } = await supabaseAdmin
    .from("users")
    .select("id, organizationId, role")
    .eq("authUserId", user.id)
    .maybeSingle();

  // Si hubo un error en la base de datos (p. ej. indisponibilidad de red / timeout):
  // NO cerramos la sesión en Supabase Auth porque podría ser un error transitorio.
  if (dbError) {
    console.error("[Middleware] Error transitorio consultando public.users:", dbError.message);
    return { response: getResponse(), user, appUser: null, dbError: true };
  }

  // Solo cerramos la sesión si la consulta fue EXITOSA pero NO existe fila o no tiene organizationId
  if (!dbUser || !dbUser.organizationId) {
    await supabase.auth.signOut();
    return { response: getResponse(), user: null, appUser: null, dbError: false };
  }

  const appUser = dbUser as MiddlewareAppUser;

  if (cacheKey && !didRotateTokens()) {
    if (middlewareSessionCache.size >= SESSION_CACHE_MAX) {
      const oldestKey = middlewareSessionCache.keys().next().value;
      if (oldestKey) middlewareSessionCache.delete(oldestKey);
    }
    middlewareSessionCache.set(cacheKey, {
      user,
      appUser,
      expiresAt: Date.now() + SESSION_CACHE_TTL_MS,
    });
  }

  return {
    response: getResponse(),
    user,
    appUser,
    dbError: false,
  };
};
