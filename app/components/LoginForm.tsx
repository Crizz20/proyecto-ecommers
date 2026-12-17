"use client";

import { useState, useEffect, Suspense, ChangeEvent, FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import InputCustom from "./common/input";
import { useAuth } from "@/app/context/AuthContext";

function LoginContent() {
  const router = useRouter();
  const { login } = useAuth();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [isLoading, setIsLoading] = useState(false);
  const [resetMessage, setResetMessage] = useState("");

  const searchParams = useSearchParams();

  useEffect(() => {
    const reset = searchParams.get("reset");
    if (reset === "success") {
      setResetMessage(
        "Tu contraseña se restableció correctamente. Inicia sesión con la nueva contraseña."
      );
      setTimeout(() => setResetMessage(""), 5000);
    }
  }, [searchParams]);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    const res = await fetch("/api/usuarios/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        correo: formData.email,
        contrasena: formData.password,
      }),
    });

    const data = await res.json();

    if (res.ok) {
      localStorage.setItem("token", data.token);
      login(data.usuario);
      router.push("/ecommers");
    } else {
      alert(data.msg || "Credenciales incorrectas");
    }

    setIsLoading(false);
  };

  return (
    <div className="auth-grid">
      <div className="auth-brand">
        <Link href="/ecommers" className="auth-brand-logo">
          ByteMarket<span className="logo-dot">.</span>
        </Link>
        <p className="auth-brand-text">
          Tecnología, moda, calzado y relojería en un solo lugar. Entra para
          seguir tus pedidos y guardar tus favoritos.
        </p>
        <Link href="/ecommers" className="auth-brand-foot">
          <ArrowLeft size={15} aria-hidden />
          Continuar comprando
        </Link>
      </div>

      <div className="auth-panel">
        <span className="kicker">Cuenta</span>
        <h1 className="auth-title">Inicia sesión</h1>

        {resetMessage && (
          <div className="auth-message" role="status">
            {resetMessage}
          </div>
        )}

        <form className="auth-form" onSubmit={handleLogin}>
          <input
            type="email"
            name="email"
            className="input"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            required
          />
          <InputCustom
            isPassword={true}
            name="password"
            type="password"
            className="input"
            placeholder="Contraseña"
            value={formData.password}
            onChange={handleChange}
            required
          />
          <span
            className="auth-forgot"
            onClick={() => router.push("/forgot-password")}
          >
            ¿Olvidaste tu contraseña?
          </span>
          <button type="submit" className="auth-submit" disabled={isLoading}>
            {isLoading ? "Entrando..." : "Entrar"}
          </button>
        </form>

        <p className="auth-alt">
          ¿No tienes cuenta?{" "}
          <Link href="/ecommers/signup" className="auth-link">
            Regístrate
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginForm() {
  return (
    <Suspense fallback={<div className="auth-shell">Cargando formulario...</div>}>
      <LoginContent />
    </Suspense>
  );
}
