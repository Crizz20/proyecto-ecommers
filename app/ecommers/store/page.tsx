"use client";

import { useAuth } from "@/app/context/AuthContext";
import ProductStore from "@/app/components/ProductStore";

export default function StorePage() {
  const { usuario } = useAuth();

  return (
    <ProductStore
      isAuthenticated={!!usuario}
      usuario={usuario}
      heroTitle="Todo lo que buscas en un solo lugar: Tecnología, Moda, Calzado y Relojería"
      heroText="Una selección llena de productos para tu día a día: gadgets, prendas, tenis y relojes, con envío a todo el país."
    />
  );
}
