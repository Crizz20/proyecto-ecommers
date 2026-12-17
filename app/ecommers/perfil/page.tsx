"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/app/context/AuthContext";
import { useRouter } from "next/navigation";
import { LogOut, Pencil, ShoppingBag } from "lucide-react";
import "../../styles/perfil.css";

type Message = { text: string; type: "success" | "error" } | null;

export default function PerfilPage() {
  const { usuario, logout, updateUser } = useAuth();
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    nombre: "",
    email: "",
    telefono: "",
    direccion: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<Message>(null);

  useEffect(() => {
    if (!usuario) {
      router.push("/ecommers/login");
      return;
    }
    setFormData({
      nombre: usuario.nombre || "",
      email: usuario.email || "",
      telefono: usuario.telefono || "",
      direccion: usuario.direccion || "",
    });
  }, [usuario, router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSave = async () => {
    if (!formData.nombre || !formData.email) {
      setMessage({ text: "El nombre y el email son obligatorios", type: "error" });
      return;
    }

    setIsLoading(true);
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        setMessage({
          text: "No hay sesión activa. Inicia sesión de nuevo.",
          type: "error",
        });
        router.push("/ecommers/login");
        return;
      }

      const res = await fetch("/api/usuarios/perfil", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const data = await res.json();
        setMessage({
          text: data.msg || `Error: ${res.status}`,
          type: "error",
        });
        return;
      }

      const data = await res.json();
      setMessage({ text: "Perfil actualizado correctamente", type: "success" });
      setIsEditing(false);

      updateUser(data.usuario ?? formData);

      setTimeout(() => setMessage(null), 3000);
    } catch (error: unknown) {
      console.error("Error:", error);
      setMessage({ text: "Error de conexión. Intenta de nuevo.", type: "error" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    router.push("/ecommers/login");
  };

  if (!usuario) {
    return <div className="perfil-loading">Cargando...</div>;
  }

  return (
    <main className="perfil-container">
      <div className="perfil-header">
        <span className="kicker">Cuenta</span>
        <h1>Mi perfil</h1>
        <p>Gestiona tus datos y tu configuración de cuenta</p>
      </div>

      <div className="perfil-content">
        <div className="perfil-avatar-section">
          <div className="perfil-avatar" aria-hidden="true">
            {usuario.nombre?.charAt(0).toUpperCase() || "U"}
          </div>
          <div className="perfil-avatar-info">
            <h2>{usuario.nombre}</h2>
            <p>{usuario.email}</p>
          </div>
        </div>

        {message && (
          <div
            className={`perfil-message ${message.type}`}
            role={message.type === "error" ? "alert" : "status"}
          >
            {message.text}
          </div>
        )}

        <div className="perfil-form-section">
          <div className="perfil-form-header">
            <h3>Información personal</h3>
            {!isEditing && (
              <button
                className="perfil-btn-edit"
                onClick={() => setIsEditing(true)}
              >
                <Pencil size={15} aria-hidden />
                Editar
              </button>
            )}
          </div>

          {isEditing ? (
            <form
              className="perfil-form"
              onSubmit={(e) => {
                e.preventDefault();
                handleSave();
              }}
            >
              <div className="perfil-form-group">
                <label>Nombre completo *</label>
                <input
                  type="text"
                  name="nombre"
                  value={formData.nombre}
                  onChange={handleChange}
                  placeholder="Tu nombre"
                  required
                  className="perfil-input"
                />
              </div>

              <div className="perfil-form-group">
                <label>
                  Email * <span className="perfil-email-note">(No editable)</span>
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="tu@email.com"
                  required
                  className="perfil-input"
                />
              </div>

              <div className="perfil-form-group">
                <label>Teléfono</label>
                <input
                  type="tel"
                  name="telefono"
                  value={formData.telefono}
                  onChange={handleChange}
                  placeholder="+57 300 000 0000"
                  className="perfil-input"
                />
              </div>

              <div className="perfil-form-group">
                <label>Dirección</label>
                <input
                  type="text"
                  name="direccion"
                  value={formData.direccion}
                  onChange={handleChange}
                  placeholder="Calle, número, ciudad"
                  className="perfil-input"
                />
              </div>

              <div className="perfil-form-actions">
                <button
                  type="submit"
                  className="perfil-btn-save"
                  disabled={isLoading}
                >
                  {isLoading ? "Guardando..." : "Guardar cambios"}
                </button>
                <button
                  type="button"
                  className="perfil-btn-cancel"
                  onClick={() => setIsEditing(false)}
                >
                  Cancelar
                </button>
              </div>
            </form>
          ) : (
            <div className="perfil-info-display">
              <div className="perfil-info-row">
                <span className="perfil-label">Nombre</span>
                <span className="perfil-value">{formData.nombre}</span>
              </div>
              <div className="perfil-info-row">
                <span className="perfil-label">Email</span>
                <span className="perfil-value">{formData.email}</span>
              </div>
              <div className="perfil-info-row">
                <span className="perfil-label">Teléfono</span>
                <span className="perfil-value">
                  {formData.telefono || "No especificado"}
                </span>
              </div>
              <div className="perfil-info-row">
                <span className="perfil-label">Dirección</span>
                <span className="perfil-value">
                  {formData.direccion || "No especificada"}
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="perfil-orders-section">
          <h3>Mis pedidos</h3>
          <div className="perfil-empty-state">
            <ShoppingBag size={28} aria-hidden />
            <p>Todavía no tienes pedidos</p>
            <Link href="/ecommers" className="perfil-btn-shop">
              Explorar catálogo
            </Link>
          </div>
        </div>

        <div className="perfil-actions">
          <button className="perfil-btn-logout" onClick={handleLogout}>
            <LogOut size={16} aria-hidden />
            Cerrar sesión
          </button>
        </div>
      </div>
    </main>
  );
}
