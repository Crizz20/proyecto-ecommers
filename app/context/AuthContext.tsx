"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  ReactNode,
} from "react";
import type { AuthUser } from "@/types";

interface AuthContextValue {
  usuario: AuthUser | null;
  login: (userData: AuthUser) => void;
  logout: () => void;
  updateUser: (userData: Partial<AuthUser>) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<AuthUser | null>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("usuario");
      if (stored && stored !== "undefined" && stored !== "null") {
        setUsuario(JSON.parse(stored) as AuthUser);
      } else {
        localStorage.removeItem("usuario");
      }
    } catch (e) {
      console.error("AuthContext: error parseando usuario:", e);
      localStorage.removeItem("usuario");
    }
  }, []);

  const login = useCallback((userData: AuthUser) => {
    try {
      localStorage.setItem("usuario", JSON.stringify(userData));
    } catch (e) {
      console.error(e);
    }
    setUsuario(userData);
  }, []);

  const logout = useCallback(() => {
    try {
      localStorage.removeItem("usuario");
      localStorage.removeItem("token");
    } catch (e) {
      console.error(e);
    }
    setUsuario(null);
  }, []);

  const updateUser = useCallback((userData: Partial<AuthUser>) => {
    setUsuario((prev) => {
      if (!prev) {
        return prev;
      }
      const next = { ...prev, ...userData };
      try {
        localStorage.setItem("usuario", JSON.stringify(next));
      } catch (e) {
        console.error(e);
      }
      return next;
    });
  }, []);

  return (
    <AuthContext.Provider value={{ usuario, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    const stack = new Error().stack;
    console.error(
      "useAuth usado fuera de AuthProvider. Stack de llamada:\n",
      stack
    );
    return {
      usuario: null,
      login: (...args: unknown[]) =>
        console.warn("login() stub llamado", ...args),
      logout: () => console.warn("logout() stub llamado"),
      updateUser: (...args: unknown[]) =>
        console.warn("updateUser() stub llamado", ...args),
    };
  }
  return context;
}
