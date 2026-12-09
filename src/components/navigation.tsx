"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  LayoutDashboard,
  Users,
  FileText,
  Briefcase,
  PlusCircle,
  ShieldCheck,
  LogOut,
  Settings,
  UserCog,
  BarChart3,
} from "lucide-react";

interface CurrentUser {
  id: string;
  userId?: string;
  name: string;
  email: string;
  role: "SUPERADMIN" | "OWNER" | "MEMBER";
  organizationName: string;
  ersepLicense?: string;
}

interface AppNavigationProps {
  initialUser?: CurrentUser | null;
}

export function AppNavigation({ initialUser = null }: AppNavigationProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<CurrentUser | null>(initialUser);
  const [pendingPath, setPendingPath] = useState<string | null>(null);

  // Limpiar estado optimista apenas el router completa la transición
  useEffect(() => {
    setPendingPath(null);
  }, [pathname]);

  useEffect(() => {
    if (initialUser) {
      setUser(initialUser);
      try {
        sessionStorage.setItem("electrocba_user", JSON.stringify(initialUser));
      } catch {}
    }
  }, [initialUser]);

  useEffect(() => {
    if (!initialUser) {
      fetch("/api/auth/me", { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.authenticated && data?.user) {
            setUser(data.user);
            try {
              sessionStorage.setItem("electrocba_user", JSON.stringify(data.user));
            } catch {}
          } else if (data && !data.authenticated) {
            setUser(null);
            try {
              sessionStorage.removeItem("electrocba_user");
            } catch {}
          }
        })
        .catch(() => {});
    }

    // Prefetch escalonado tras la carga inicial para no saturar conexiones ni generar estampida en frío
    const routesToWarm = [
      "/dashboard",
      "/customers",
      "/quotes",
      "/jobs",
      ...(initialUser?.role === "SUPERADMIN" ? ["/admin/metrics"] : []),
    ].filter((r) => r !== pathname);

    const timers: Array<ReturnType<typeof setTimeout>> = [];
    const mainTimer = setTimeout(() => {
      routesToWarm.forEach((route, idx) => {
        const t = setTimeout(() => {
          try {
            router.prefetch(route);
          } catch {}
        }, idx * 140);
        timers.push(t);
      });
    }, 450);
    timers.push(mainTimer);

    return () => {
      timers.forEach(clearTimeout);
    };
  }, [router, initialUser, pathname]);

  const handleNavClick = useCallback(
    (targetHref: string) => {
      if (targetHref !== pathname) {
        setPendingPath(targetHref);
      }
    },
    [pathname]
  );

  const handleWarmRoute = useCallback(
    (targetHref: string) => {
      try {
        router.prefetch(targetHref);
      } catch {}
    },
    [router]
  );

  const handleLogout = async () => {
    try {
      sessionStorage.clear();
      localStorage.removeItem("electrocba_user");
    } catch {}
    setUser(null);

    try {
      const supabase = createClient();
      await supabase.auth.signOut();
    } catch {}

    try {
      await fetch("/api/auth/logout", { method: "POST", keepalive: true });
    } catch {}

    window.location.replace("/login");
  };

  if (
    pathname.startsWith("/login") ||
    pathname.startsWith("/p/") ||
    pathname.startsWith("/payments/checkout")
  ) {
    return null;
  }

  const isSuperadmin = user?.role === "SUPERADMIN";
  const effectivePath = pendingPath || pathname;
  const isNavigating = Boolean(pendingPath && pendingPath !== pathname);

  const desktopNavLinks = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/customers", label: "Clientes", icon: Users },
    { href: "/quotes/new", label: "Nuevo", icon: PlusCircle, isPrimary: true },
    { href: "/quotes", label: "Presupuestos", icon: FileText },
    { href: "/jobs", label: "Trabajos", icon: Briefcase },
    ...(isSuperadmin
      ? [
          { href: "/dashboard/users", label: "Usuarios", icon: UserCog },
          { href: "/admin/metrics", label: "Métricas", icon: BarChart3 },
        ]
      : []),
    { href: "/dashboard/settings", label: "Ajustes", icon: Settings },
  ];

  const mobileNavLinks = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/customers", label: "Clientes", icon: Users },
    { href: "/quotes/new", label: "Cotizar", icon: PlusCircle, isPrimary: true },
    { href: "/quotes", label: "Presupuestos", icon: FileText },
    { href: "/jobs", label: "Trabajos", icon: Briefcase },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-obsidian-200 relative">
        {isNavigating && (
          <div className="absolute top-0 left-0 right-0 h-0.5 overflow-hidden bg-oxford/10">
            <div className="h-full w-1/2 bg-accent animate-nav-progress" />
          </div>
        )}

        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link
            href="/dashboard"
            onClick={() => handleNavClick("/dashboard")}
            className="flex items-center space-x-2 sm:space-x-3 group min-w-0"
          >
            <div className="relative flex items-center shrink-0">
              <Image
                src="/logo-full.png"
                alt="ElectroCba - Ingeniería & Servicios Técnicos"
                width={195}
                height={40}
                className="h-8 sm:h-9 w-auto max-w-[140px] sm:max-w-none object-contain transition-transform group-hover:scale-[1.02]"
                priority
              />
            </div>
            <div className="hidden sm:flex flex-col border-l border-obsidian-200 pl-3">
              <div className="flex items-center space-x-1">
                <ShieldCheck className="w-3 h-3 text-accent-warm" />
                <span className="text-[10px] font-bold tracking-widest text-accent-warm uppercase tabular-nums">
                  {user?.ersepLicense || "ERSeP Cat. III • Córdoba"}
                </span>
              </div>
              <span className="block text-[10px] text-obsidian-500">
                Córdoba Capital
              </span>
            </div>
          </Link>

          <div className="flex items-center space-x-2 sm:space-x-3 shrink-0">
            <div className="hidden sm:block text-right">
              <div className="flex items-center justify-end gap-1.5" suppressHydrationWarning>
                <span className="text-xs font-semibold text-oxford" suppressHydrationWarning>
                  {user?.name || "Instalador Habilitado"}
                </span>
                <span
                  suppressHydrationWarning
                  className={`text-[9px] font-medium tracking-wider uppercase px-1.5 py-0.5 rounded border ${
                    user?.role === "SUPERADMIN"
                      ? "bg-oxford text-accent border-oxford-800"
                      : user?.role === "OWNER"
                      ? "bg-oxford text-white border-oxford-800"
                      : "bg-obsidian-100 text-obsidian-600 border-obsidian-200"
                  }`}
                >
                  {user?.role || "OWNER"}
                </span>
              </div>
              <p className="text-[10px] uppercase tracking-wider text-obsidian-600 font-medium">
                {user?.organizationName || "ElectroCba"}
              </p>
            </div>

            {isSuperadmin && (
              <Link
                href="/dashboard/users"
                onMouseEnter={() => handleWarmRoute("/dashboard/users")}
                onClick={() => handleNavClick("/dashboard/users")}
                title="Gestión de Usuarios (Superadmin)"
                aria-label="Gestión de Usuarios"
                className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-all cursor-pointer shrink-0 touch-manipulation active:scale-90 ${
                  effectivePath === "/dashboard/users"
                    ? "bg-oxford text-accent border-oxford-800"
                    : "bg-obsidian-50 hover:bg-obsidian-100 text-obsidian-600 hover:text-oxford border-obsidian-200"
                }`}
              >
                <UserCog
                  className={`w-5 h-5 pointer-events-none ${
                    effectivePath === "/dashboard/users" ? "text-accent" : "text-accent-warm"
                  }`}
                  strokeWidth={1.6}
                />
              </Link>
            )}

            {isSuperadmin && (
              <Link
                href="/admin/metrics"
                onMouseEnter={() => handleWarmRoute("/admin/metrics")}
                onClick={() => handleNavClick("/admin/metrics")}
                title="Métricas de Plataforma (Superadmin)"
                aria-label="Métricas de Plataforma"
                className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-all cursor-pointer shrink-0 touch-manipulation active:scale-90 ${
                  effectivePath === "/admin/metrics" || effectivePath === "/dashboard/metrics"
                    ? "bg-oxford text-accent border-oxford-800"
                    : "bg-obsidian-50 hover:bg-obsidian-100 text-obsidian-600 hover:text-oxford border-obsidian-200"
                }`}
              >
                <BarChart3
                  className={`w-5 h-5 pointer-events-none ${
                    effectivePath === "/admin/metrics" || effectivePath === "/dashboard/metrics"
                      ? "text-accent"
                      : "text-accent-warm"
                  }`}
                  strokeWidth={1.6}
                />
              </Link>
            )}

            <Link
              href="/dashboard/settings"
              onMouseEnter={() => handleWarmRoute("/dashboard/settings")}
              onClick={() => handleNavClick("/dashboard/settings")}
              title="Configuración de la Organización"
              aria-label="Configuración de la Organización"
              className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-all cursor-pointer shrink-0 touch-manipulation active:scale-90 ${
                effectivePath === "/dashboard/settings"
                  ? "bg-oxford text-accent border-oxford-800"
                  : "bg-obsidian-50 hover:bg-obsidian-100 text-obsidian-600 hover:text-oxford border-obsidian-200"
              }`}
            >
              <Settings
                className={`w-5 h-5 pointer-events-none ${
                  effectivePath === "/dashboard/settings" ? "text-accent" : "text-accent-warm"
                }`}
                strokeWidth={1.6}
              />
            </Link>

            <button
              onClick={handleLogout}
              type="button"
              title="Cerrar Sesión"
              aria-label="Cerrar Sesión"
              className="w-10 h-10 rounded-xl bg-obsidian-50 hover:bg-red-50 active:scale-90 text-obsidian-600 hover:text-destructive border border-obsidian-200 hover:border-red-200 flex items-center justify-center transition-all cursor-pointer shrink-0 touch-manipulation"
            >
              <LogOut className="w-5 h-5 pointer-events-none" strokeWidth={1.6} />
            </button>
          </div>
        </div>
      </header>

      <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/98 backdrop-blur border-t border-obsidian-200 pb-safe shadow-md">
        <div className="grid grid-cols-5 h-16 items-center px-1 max-w-md mx-auto">
          {mobileNavLinks.map((item) => {
            const Icon = item.icon;
            const isActive = effectivePath === item.href;

            if (item.isPrimary) {
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onTouchStart={() => handleWarmRoute(item.href)}
                  onClick={() => handleNavClick(item.href)}
                  className="flex flex-col items-center justify-center -mt-6 group"
                >
                  <div className="w-13 h-13 rounded-2xl bg-oxford hover:bg-oxford-hover text-white flex items-center justify-center shadow-md border-2 border-accent ring-4 ring-white transition-all active:scale-95">
                    <PlusCircle className="w-7 h-7 text-accent" strokeWidth={1.8} />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-oxford mt-1">
                    Cotizar
                  </span>
                </Link>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                onTouchStart={() => handleWarmRoute(item.href)}
                onClick={() => handleNavClick(item.href)}
                className={`flex flex-col items-center justify-center py-1 transition-colors ${
                  isActive
                    ? "text-oxford font-semibold"
                    : "text-obsidian-500 hover:text-oxford"
                }`}
              >
                <Icon
                  className="w-5 h-5"
                  strokeWidth={isActive ? 2 : 1.5}
                />
                <span className="text-[10px] mt-1 font-medium">{item.label}</span>
                {isActive ? (
                  <span className="w-1 h-1 rounded-full bg-accent mt-0.5" />
                ) : (
                  <span className="w-1 h-1 mt-0.5" />
                )}
              </Link>
            );
          })}
        </div>
      </nav>

      <div className="hidden sm:block bg-oxford text-white border-b border-oxford-800">
        <div className="max-w-5xl mx-auto px-4 flex items-center justify-between">
          <div className="flex items-center space-x-1">
            {desktopNavLinks.map((item) => {
              const Icon = item.icon;
              const isActive =
                effectivePath === item.href ||
                (item.href === "/admin/metrics" && effectivePath === "/dashboard/metrics");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onMouseEnter={() => handleWarmRoute(item.href)}
                  onClick={() => handleNavClick(item.href)}
                  className={`flex items-center space-x-2 px-4 py-3 text-xs font-medium tracking-wide transition-colors relative ${
                    isActive
                      ? "text-white bg-oxford-800"
                      : "text-obsidian-300 hover:text-white hover:bg-oxford-800/70"
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 ${
                      isActive ? "text-accent" : "text-obsidian-400"
                    }`}
                    strokeWidth={1.5}
                  />
                  <span>{item.label}</span>
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent" />
                  )}
                </Link>
              );
            })}
          </div>

          <Link
            href="/quotes/new"
            onMouseEnter={() => handleWarmRoute("/quotes/new")}
            onClick={() => handleNavClick("/quotes/new")}
            className="bg-oxford-800 hover:bg-oxford-700 text-white border border-accent/40 text-xs font-semibold py-1.5 px-3.5 rounded-lg flex items-center space-x-1.5 shadow-sm transition-all"
          >
            <PlusCircle className="w-3.5 h-3.5 text-accent" strokeWidth={1.5} />
            <span>Emitir Presupuesto Formal</span>
          </Link>
        </div>
      </div>
    </>
  );
}
