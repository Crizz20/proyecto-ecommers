"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Package, ShoppingCart } from "lucide-react";
import "@/app/styles/ecommers.css";
import type { Producto } from "@/types";
import { addToCart } from "@/lib/cart";

function formatCOP(value: number | string) {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(Number(value));
}

export default function ProductoDetalle() {
  const params = useParams();
  const router = useRouter();
  const [producto, setProducto] = useState<Producto | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");

  const id = params?.id as string | undefined;

  useEffect(() => {
    const fetchProducto = async () => {
      if (!id) return;

      try {
        const res = await fetch(`/api/productos/${id}`);
        if (!res.ok) {
          setLoading(false);
          return;
        }
        const data: Producto = await res.json();
        setProducto(data);
        setSelectedImage(data.imagen ?? "/placeholder.svg");
        setLoading(false);
      } catch (error) {
        console.error("Error al cargar el producto:", error);
        setLoading(false);
      }
    };
    fetchProducto();
  }, [id]);

  useEffect(() => {
    if (!loading) {
      try {
        window.scrollTo({ top: 0, behavior: "auto" });
      } catch {
        // noop en entornos donde window no esté disponible
      }
    }
  }, [loading, id]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleAgregar = () => {
    if (!producto) return;
    addToCart(producto);
    setToast(`${producto.nombre} agregado al carrito`);
  };

  const handleComprarAhora = () => {
    if (!producto) return;
    addToCart(producto);
    router.push("/ecommers/carrito");
  };

  if (loading) {
    return <div className="detail-loading">Cargando producto...</div>;
  }

  if (!producto) {
    return (
      <div className="detail-loading">
        <p>No encontramos este producto.</p>
        <Link href="/ecommers" className="btn-secondary">
          <ArrowLeft size={16} aria-hidden />
          Volver al catálogo
        </Link>
      </div>
    );
  }

  const mainImage = producto.imagen ?? "/placeholder.svg";

  return (
    <div className="product-detail" role="main">
      <div className="detail-grid">
        <aside className="detail-media">
          <div className="detail-cover">
            <img
              src={selectedImage ?? mainImage}
              alt={producto.nombre}
              className="detail-cover-img"
            />
          </div>

          <div className="detail-thumbs">
            <button
              className={`detail-thumb ${
                selectedImage === mainImage ? "detail-thumb--active" : ""
              }`}
              onClick={() => setSelectedImage(mainImage)}
              aria-label={`Seleccionar imagen principal de ${producto.nombre}`}
            >
              <img src={mainImage} alt={`miniatura de ${producto.nombre}`} />
            </button>
          </div>
        </aside>

        <section className="detail-info">
          <Link href="/ecommers" className="btn-secondary">
            <ArrowLeft size={16} aria-hidden />
            Catálogo
          </Link>

          <span className="kicker detail-kicker">
            {producto.categoria_nombre ?? "Catálogo"}
          </span>
          <h1 className="detail-title">{producto.nombre}</h1>
          <div className="detail-price">{formatCOP(producto.precio)}</div>

          <p className="detail-desc">{producto.descripcion}</p>

          <dl className="detail-meta">
            <div>
              <dt>Categoría</dt>
              <dd>{producto.categoria_nombre ?? "—"}</dd>
            </div>
            <div>
              <dt>Disponibilidad</dt>
              <dd>{producto.stock} unidades</dd>
            </div>
          </dl>

          <div className="detail-actions">
            <button
              onClick={handleComprarAhora}
              className="btn-primary"
              aria-label="Comprar ahora"
            >
              <ShoppingCart size={18} aria-hidden />
              Comprar ahora
            </button>
            <button
              onClick={handleAgregar}
              className="btn-secondary"
              aria-label="Agregar al carrito"
            >
              Agregar al carrito
            </button>
          </div>

          <div className="detail-shipping">
            <span>Envío a domicilio · despacho en 5-7 días hábiles</span>
            <strong>$10.000</strong>
          </div>
        </section>
      </div>

      <div
        className={`toast${toast ? " toast--open" : ""}`}
        role="status"
        aria-live="polite"
      >
        {toast && (
          <>
            <Package size={16} aria-hidden />
            <span>{toast}</span>
          </>
        )}
      </div>
    </div>
  );
}
