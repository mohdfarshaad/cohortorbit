"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { AuthAPI } from "@/lib/api/auth.api";
import { Role, User } from "@/lib/types/user.types";
import { LoginDTO, RegisterDTO } from "@/lib/schemas/auth.schema";

type AuthContextType = {
  user: User | null;
  loading: boolean;
  error: string | null;
  register: (data: RegisterDTO, next?: string | null) => Promise<void>;
  login: (data: LoginDTO, next?: string | null) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function getStudentDestination(role: Role, next?: string | null) {
  if (role === Role.STUDENT && next) {
    try {
      const destination = new URL(next, window.location.origin);
      if (destination.origin === window.location.origin) {
        return `${destination.pathname}${destination.search}${destination.hash}`;
      }
    } catch {
      return "/learn";
    }
  }

  if (role === Role.ADMIN) return "/admin";

  return role === Role.INSTRUCTOR ? "/studio" : "/learn";
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const isMounted = useRef(true);

  const logout = useCallback(async () => {
    try {
      await AuthAPI.logout();
    } catch (err) {
      console.error("Logout API error (ignored):", err);
    } finally {
      if (isMounted.current) {
        setUser(null);
        router.replace("/login");
      }
    }
  }, [router]);

  const fetchUser = useCallback(
    async (skipLoading = false) => {
      if (typeof window !== "undefined") {
        const path = window.location.pathname;
        if (path === "/auth/login" || path === "/auth/register") {
          setLoading(false);
          return;
        }
      }

      if (!skipLoading && isMounted.current) setLoading(true);

      try {
        const userData = await AuthAPI.me();

        if (!isMounted.current) return;

        if (userData?.data) {
          setUser(userData.data);
        } else {
          setUser(null);
        }
      } catch {
        if (!isMounted.current) return;
        setUser(null);
      } finally {
        if (!skipLoading && isMounted.current) setLoading(false);
      }
    },
    [],
  );

  // Initial load
  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  // --- Register ---
  const register = async (data: RegisterDTO, next?: string | null) => {
    setError(null);
    const res = await AuthAPI.register(data);
    if (!res) {
      setError("Registration failed");
      throw new Error("Registration failed");
    }

    const userRes = await AuthAPI.me();
    if (!userRes) {
      throw new Error("Failed to fetch user");
    }

    setUser(userRes.data);
    router.replace(getStudentDestination(userRes.data.role, next));
  };

  // --- Login ---
  const login = async (data: LoginDTO, next?: string | null) => {
    setError(null);
    const res = await AuthAPI.login(data);

    if (!res) {
      setError("Login failed");
      throw new Error("Login failed");
    }

    const userRes = await AuthAPI.me();

    if (!userRes) {
      throw new Error("Failed to fetch user");
    }

    setUser(userRes.data);

    router.replace(getStudentDestination(userRes.data.role, next));
  };
  const value = {
    user,
    loading,
    error,
    register,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};
