"use client";

import { useEffect, useState, createContext, useContext, useCallback } from "react";
import { useRouter } from "next/navigation";
import type { UserRole } from "@/lib/types";
import { ROLE_ROUTES } from "@/lib/role-config";

interface SessionUser {
  id: string;
  username: string;
  role: UserRole;
  displayName: string;
  room?: string;
  phone?: string;
  address?: string;
}

interface SessionContextValue {
  user: SessionUser | null;
  loading: boolean;
  logout: () => Promise<void>;
  setUser: (user: SessionUser | null) => void;
}

const SessionContext = createContext<SessionContextValue>({
  user: null,
  loading: true,
  logout: async () => {},
  setUser: () => {},
});

export function useSession() {
  return useContext(SessionContext);
}

export function useRequireAuth(requiredRole?: UserRole | UserRole[]) {
  const { user, loading } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (requiredRole) {
      const allowed = Array.isArray(requiredRole)
        ? requiredRole
        : [requiredRole];
      if (!allowed.includes(user.role)) {
        router.replace(ROLE_ROUTES[user.role] || "/");
      }
    }
  }, [user, loading, requiredRole, router]);

  return { user, loading };
}

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const fetchSession = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        setUser(await res.json());
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial session fetch
    fetchSession();
  }, [fetchSession]);

  const logout = useCallback(async () => {
    await fetch("/api/auth", { method: "DELETE" });
    setUser(null);
    router.push("/login");
    router.refresh();
  }, [router]);

  return (
    <SessionContext.Provider value={{ user, loading, logout, setUser }}>
      {children}
    </SessionContext.Provider>
  );
}
