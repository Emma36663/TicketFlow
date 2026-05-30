"use client";

import { useEffect, useState, createContext, useContext, useCallback } from "react";
import { useRouter } from "next/navigation";
import type { UserRole } from "@/lib/types";

interface SessionUser {
  id: string;
  username: string;
  role: UserRole;
  displayName: string;
}

interface SessionContextValue {
  user: SessionUser | null;
  loading: boolean;
  logout: () => Promise<void>;
}

const SessionContext = createContext<SessionContextValue>({
  user: null,
  loading: true,
  logout: async () => {},
});

export function useSession() {
  return useContext(SessionContext);
}

export function useRequireAuth(requiredRole?: UserRole) {
  const { user, loading } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (requiredRole && user.role !== requiredRole) {
      const routes: Record<string, string> = {
        resident: "/resident",
        property_manager: "/property-manager",
        dispatcher: "/dispatcher",
        technician: "/technician",
        finance_staff: "/finance",
      };
      router.replace(routes[user.role] || "/");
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
    fetchSession();
  }, [fetchSession]);

  const logout = useCallback(async () => {
    await fetch("/api/auth", { method: "DELETE" });
    setUser(null);
    router.push("/login");
    router.refresh();
  }, [router]);

  return (
    <SessionContext.Provider value={{ user, loading, logout }}>
      {children}
    </SessionContext.Provider>
  );
}
