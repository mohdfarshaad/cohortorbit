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
  register: (data: RegisterDTO) => Promise<void>;
  login: (data: LoginDTO) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  const logout = useCallback(async () => {
    try {
      await AuthAPI.logout();
    } catch (err) {
      console.error("Logout API error (ignored):", err);
    } finally {
      if (isMounted.current) {
        setUser(null);
      }
    }
  }, []);


  const fetchUser = useCallback(
    async (skipLoading = false) => {
      if (typeof window !== "undefined") {
        const path = window.location.pathname;
        if (path === "/login" || path === "/register") {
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
      } catch (error) {
        console.error("Auth error", error);
        if (!isMounted.current) return;
        setUser(null);

        if (window.location.pathname !== "/login") {
          router.replace("/login");
        }
      } finally {
        if (!skipLoading && isMounted.current) setLoading(false);
      }
    },
    [router],
  );

  // Initial load
  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  // --- Register ---
  const register = async (data: RegisterDTO) => {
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
    if (userRes.data.role === Role.INSTRUCTOR) {
      router.replace("/studio");
    } else {
      router.replace("/learn");
    }
  };

  // --- Login ---
const login = async (data: LoginDTO) => {
  setError(null);
  const res = await AuthAPI.login(data);
  console.log('Login API response:', res); 
  if (!res) {
    setError("Login failed");
    throw new Error("Login failed");
  }

  const userRes = await AuthAPI.me();
  console.log('Me API response:', userRes); 
  if (!userRes) {
    throw new Error("Failed to fetch user");
  }

  console.log('User data:', userRes.data); 
  setUser(userRes.data);

  console.log('Role:', userRes.data.role); 
  if (userRes.data.role === Role.INSTRUCTOR) {
    console.log('Redirecting to /studio'); 
    router.replace("/studio");
  } else {
    console.log('Redirecting to /learn'); 
    router.replace("/learn");
  }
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
