import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import pool from "@/lib/db";
import { JWT_SECRET } from "@/lib/config";

interface JwtPayload {
  id: number;
}

type DbProfile = {
  id: number;
  nombre: string;
  correo: string | null;
  telefono: string | null;
  direccion: string | null;
};

function getUserId(request: NextRequest): number | null {
  const token = request.headers.get("Authorization")?.replace("Bearer ", "");

  if (!token) {
    return null;
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;
    return typeof decoded.id === "number" ? decoded.id : null;
  } catch {
    return null;
  }
}

function toProfile(row: DbProfile) {
  return {
    id: row.id,
    nombre: row.nombre,
    email: row.correo,
    telefono: row.telefono ?? "",
    direccion: row.direccion ?? "",
  };
}

export async function PUT(request: NextRequest) {
  try {
    const userId = getUserId(request);

    if (userId === null) {
      return NextResponse.json(
        { msg: "No autorizado - Token inválido o ausente" },
        { status: 401 }
      );
    }

    const { nombre, email, telefono, direccion } = await request.json();

    if (!nombre || !email) {
      return NextResponse.json(
        { msg: "Nombre y email son requeridos" },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json({ msg: "Email inválido" }, { status: 400 });
    }

    const result = await pool.query<DbProfile>(
      `UPDATE usuarios
       SET nombre = $1, correo = $2, telefono = $3, direccion = $4
       WHERE id = $5
       RETURNING id, nombre, correo, telefono, direccion`,
      [nombre, email, telefono || "", direccion || "", userId]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        { msg: "Usuario no encontrado" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        msg: "Perfil actualizado exitosamente",
        usuario: toProfile(result.rows[0]),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error al actualizar perfil:", error);
    return NextResponse.json(
      { msg: "Error al actualizar perfil" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const userId = getUserId(request);

    if (userId === null) {
      return NextResponse.json(
        { msg: "No autorizado - Token inválido o ausente" },
        { status: 401 }
      );
    }

    const result = await pool.query<DbProfile>(
      "SELECT id, nombre, correo, telefono, direccion FROM usuarios WHERE id = $1",
      [userId]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        { msg: "Usuario no encontrado" },
        { status: 404 }
      );
    }

    return NextResponse.json(toProfile(result.rows[0]), { status: 200 });
  } catch (error) {
    console.error("Error al obtener perfil:", error);
    return NextResponse.json(
      { msg: "Error al obtener perfil" },
      { status: 500 }
    );
  }
}
