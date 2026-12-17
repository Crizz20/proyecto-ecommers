# ByteMarket

Tienda online curada de **tecnología, moda, calzado (tenis), relojes y accesorios**. Catálogo multi-categoría con autenticación, carrito, perfil de usuario y pago en línea con Wompi.

## Stack

| Área | Herramienta |
|------|-------------|
| Framework | Next.js 16 (App Router, Turbopack) |
| UI | React 19 + TypeScript |
| Estilos | Tailwind CSS 4 + CSS propio con tokens (`app/globals.css`, `app/styles/`) |
| Iconos | `lucide-react` |
| Base de datos | PostgreSQL (`pg`) |
| Auth | JWT (`jsonwebtoken`) + `bcryptjs` |
| Pagos | Wompi (Widget Checkout + firma de integridad) |

## Sistema de diseño

La identidad visual está documentada en [`DESIGN.md`](./DESIGN.md): papel cálido, tinta profunda, acento bermellón, tipografía Archivo Black + DM Sans cargada con `next/font`, bordes nítidos y sombra dura tipo imprenta. Toda página nueva debe reutilizar esos tokens.

## Estructura

```plaintext
ecommers/
 ┣ app/
 ┃  ┣ api/                  # Rutas de API (productos, categorías, usuarios, pagos)
 ┃  ┣ components/           # Navbar, ProductStore, LoginForm, FormularioPago, InputCustom
 ┃  ┣ context/              # AuthContext (sesión + perfil)
 ┃  ┣ ecommers/             # Tienda, carrito, pago, perfil, login, signup, detalle
 ┃  ┣ styles/               # ecommers.css, carrito.css, pago.css, perfil.css, auth.css
 ┃  ┣ globals.css           # Tokens del sistema de diseño
 ┃  ┗ layout.tsx            # Fuentes y layout raíz
 ┣ lib/                     # db, cart, wompi, config
 ┣ types/                   # Tipos compartidos
 ┣ .env.example             # Variables de entorno requeridas
 ┣ DESIGN.md                # Contrato visual
 ┗ README.md
```

## Puesta en marcha

```bash
npm install
cp .env.example .env   # completa las variables
npm run dev
```

Variables principales (ver `.env.example`):

- `DATABASE_URL`
- `JWT_SECRET`
- `NEXT_PUBLIC_WOMPI_PUBLIC_KEY`, `WOMPI_PRIVATE_KEY`, `WOMPI_INTEGRITY_SECRET`
- `NEXT_PUBLIC_APP_URL`

## Scripts

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción |
| `npm run start` | Servir el build |
| `npm run lint` | ESLint |

## Flujo de compra

1. Explora el catálogo y filtra por categoría o búsqueda.
2. Agrega productos al carrito y elige envío (recogida o domicilio).
3. Inicia sesión y confirma el pago con Wompi.
4. Revisa el comprobante en `/ecommers/pago-confirmacion`.
