"use client";

import ProductStore from "@/app/components/ProductStore";

export default function EcommersStorePage() {
  return (
    <ProductStore
      isAuthenticated={false}
      heroTitle="Todo lo que buscas en un solo lugar: Tecnología, Moda, Calzado y Relojería"
      heroText="Una selección llena de productos para tu día a día: gadgets, prendas, tenis y relojes, con envío a todo el país."
    />
  );
}
