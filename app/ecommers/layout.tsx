"use client";

import { AuthProvider } from "@/app/context/AuthContext";
import { usePathname } from "next/navigation";
import Navbar from "@/app/components/Navbar";
import { ReactNode } from "react";

export default function EcommersLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <AuthProvider>
      <div className="page-wrapper">
        {pathname !== "/ecommers/login" &&
          pathname !== "/ecommers/signup" && <Navbar />}
        <main className="main-content">{children}</main>
        <footer className="footer">
          <span className="kicker">ByteMarket · Tienda curada multi-categoría</span>
          <p>
            &copy; {new Date().getFullYear()} ByteMarket — Todos los derechos
            reservados
          </p>
        </footer>
      </div>
    </AuthProvider>
  );
}
