"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, Package, ShoppingCart } from "lucide-react";
import "@/app/styles/ecommers.css";
import type { Producto, Categoria, AuthUser } from "@/types";
import { addToCart } from "@/lib/cart";

interface ProductStoreProps {
  isAuthenticated?: boolean;
  usuario?: AuthUser | null;
  heroTitle?: string;
  heroText?: string;
}

export default function ProductStore({
  heroTitle = "Todo lo que buscas en un solo lugar: Tecnología, Moda, Calzado y Relojería",
  heroText = "Una selección llena de productos para tu día a día: gadgets, prendas, tenis y relojes, con envío a todo el país.",
}: ProductStoreProps) {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [productosFiltrados, setProductosFiltrados] = useState<Producto[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState("");
  const [filtro, setFiltro] = useState("");
  const [errorCarga, setErrorCarga] = useState("");
  const [toast, setToast] = useState("");

  useEffect(() => {
    const fetchDatos = async () => {
      try {
        const resProductos = await fetch("/api/productos");
        const productosData: unknown = await resProductos.json();

        if (!resProductos.ok || !Array.isArray(productosData)) {
          throw new Error("No se pudieron cargar los productos");
        }
        setProductos(productosData as Producto[]);

        const resCategorias = await fetch("/api/categorias");
        const categoriasData: unknown = await resCategorias.json();
        setCategorias(
          Array.isArray(categoriasData) ? (categoriasData as Categoria[]) : []
        );
      } catch (error) {
        console.error("Error al cargar los datos:", error);
        setErrorCarga(
          "No pudimos cargar el catálogo. Intenta de nuevo en unos momentos."
        );
      }
    };
    fetchDatos();
  }, []);

  useEffect(() => {
    const categoriaId = categoriaSeleccionada
      ? parseInt(categoriaSeleccionada, 10)
      : null;

    const filtrados = productos.filter((producto) => {
      const coincideCategoria = categoriaId
        ? producto.categoria_id === categoriaId
        : true;

      const coincideFiltro = producto.nombre
        .toLowerCase()
        .includes(filtro.toLowerCase());

      return coincideCategoria && coincideFiltro;
    });
    setProductosFiltrados(filtrados);
  }, [productos, filtro, categoriaSeleccionada]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  const categoriaNombre = (id?: number | null) =>
    categorias.find((categoria) => categoria.id === id)?.nombre ?? "Catálogo";

  const formatCOP = (value: number | string) =>
    new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0,
    }).format(Number(value));

  const handleAgregar = (producto: Producto) => {
    addToCart(producto);
    setToast(`${producto.nombre} agregado al carrito`);
  };

  const destacado = productos[0] ?? null;

  return (
    <>
      <section className="editorial-hero">
        <div className="hero-copy">
          <span className="kicker hero-kicker">Catálogo independiente</span>
          <h1 className="hero-title">{heroTitle}</h1>
          <p className="hero-text">{heroText}</p>
          <div className="hero-actions">
            <a href="#productos" className="btn-primary">
              Explorar catálogo
              <BookOpen size={18} aria-hidden />
            </a>
            <Link href="/ecommers/carrito" className="btn-secondary">
              <ShoppingCart size={18} aria-hidden />
              Ver carrito
            </Link>
          </div>
        </div>

        <div className="hero-feature">
          <div className="hero-cover">
            <img
              src={destacado?.imagen ?? "/placeholder.svg"}
              alt={
                destacado
                  ? `Imagen de ${destacado.nombre}`
                  : "Producto destacado del catálogo"
              }
              className="hero-cover-img"
            />
          </div>
          {destacado ? (
            <div className="hero-feature-meta">
              <span className="kicker">
                {categoriaNombre(destacado.categoria_id)}
              </span>
              <p className="hero-feature-name">{destacado.nombre}</p>
              <span className="hero-feature-price">
                {formatCOP(destacado.precio)}
              </span>
            </div>
          ) : (
            <p className="hero-cover-caption">Producto destacado</p>
          )}
        </div>
      </section>

      <main className="catalog">
        <div className="catalog-toolbar">
          <div className="catalog-titles">
            <span className="kicker">Catálogo</span>
            <h2 className="catalog-heading">Todos los productos</h2>
          </div>

          <div className="filters">
            <select
              onChange={(e) => setCategoriaSeleccionada(e.target.value)}
              className="filter-select"
              aria-label="Filtrar por categoría"
            >
              <option value="">Todas las categorías</option>
              {categorias.map((categoria) => (
                <option key={categoria.id} value={categoria.id}>
                  {categoria.nombre}
                </option>
              ))}
            </select>

            <input
              type="text"
              placeholder="Buscar productos..."
              value={filtro}
              onChange={(e) => setFiltro(e.target.value)}
              className="filter-input"
              aria-label="Buscar productos"
            />
          </div>
        </div>

        {errorCarga ? (
          <p className="catalog-empty">{errorCarga}</p>
        ) : productosFiltrados.length === 0 ? (
          <p className="catalog-empty">No se encontraron productos.</p>
        ) : (
          <div id="productos" className="catalog-grid">
            {productosFiltrados.map((p) => (
              <article key={p.id} className="catalog-card">
                <Link
                  href={`/ecommers/producto/${p.id}`}
                  className="card-cover"
                  aria-label={`Ver ${p.nombre}`}
                >
                  <img
                    src={p.imagen ?? "/placeholder.svg"}
                    alt={p.nombre}
                    className="card-cover-img"
                  />
                </Link>
                <div className="card-body">
                  <span className="kicker card-cat">
                    {categoriaNombre(p.categoria_id)}
                  </span>
                  <h3 className="card-title">{p.nombre}</h3>
                  <div className="card-foot">
                    <span className="card-price">{formatCOP(p.precio)}</span>
                    <button
                      onClick={() => handleAgregar(p)}
                      className="card-add"
                      aria-label={`Agregar ${p.nombre} al carrito`}
                    >
                      <ShoppingCart size={15} aria-hidden />
                      Agregar
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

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
    </>
  );
}
