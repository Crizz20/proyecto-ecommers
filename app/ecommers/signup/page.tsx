"use client";
import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import InputCustom from "../../components/common/input";
import "../../styles/auth.css";

export default function SignUpPage() {
  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const form = e.target as HTMLFormElement;
    const nombre = form.nombre.value;
    const correo = form.email.value;
    const contrasena = form.password.value;

    const res = await fetch("/api/usuarios/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nombre, correo, contrasena }),
    });

    const data = await res.json();

    if (res.ok) {
      alert(data.msg || "Usuario registrado correctamente");
      window.location.href = "/ecommers/login";
    } else {
      alert(data.msg || "Error al registrarse");
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-grid">
        <div className="auth-brand">
          <Link href="/ecommers" className="auth-brand-logo">
            ByteMarket<span className="logo-dot">.</span>
          </Link>
          <p className="auth-brand-text">
            Crea tu cuenta para seguir tus pedidos, guardar tus favoritos y
            comprar tecnología, moda, calzado y relojería.
          </p>
          <Link href="/ecommers" className="auth-brand-foot">
            <ArrowLeft size={15} aria-hidden />
            Continuar comprando
          </Link>
        </div>

        <div className="auth-panel">
          <span className="kicker">Registro</span>
          <h1 className="auth-title">Crea tu cuenta</h1>

          <form className="auth-form" onSubmit={handleRegister}>
            <input
              type="text"
              name="nombre"
              placeholder="Nombre"
              className="input"
              required
            />
            <input
              type="email"
              name="email"
              placeholder="Email"
              className="input"
              required
            />
            <InputCustom
              isPassword={true}
              name="password"
              className="input"
              placeholder="Contraseña"
              required
              minLength={6}
            />
            <button className="auth-submit" type="submit">
              Crear cuenta
            </button>
          </form>

          <p className="auth-alt">
            ¿Ya tienes cuenta?{" "}
            <Link href="/ecommers/login" className="auth-link">
              Inicia sesión
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
