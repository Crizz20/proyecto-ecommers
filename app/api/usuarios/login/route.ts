import pool from "@/lib/db";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "@/lib/config";
import { NextResponse } from "next/server";
import type { LoginBody } from "@/types";

interface DbUser {
  id: number;
  nombre?: string;
  nombre_usuario?: string;
  nombre_completo?: string;
  correo?: string;
  email?: string;
  contrasena: string;
}

export async function POST(req: Request) {
  try {
    const { correo, contrasena } = (await req.json()) as LoginBody;

    const result = await pool.query(
      "SELECT * FROM usuarios WHERE correo = $1",
      [correo]
    );

    const user = result.rows[0] as DbUser | undefined;
    const isMatch = user
      ? await bcrypt.compare(contrasena, user.contrasena)
      : false;

    if (!user || !isMatch) {
      return NextResponse.json(
        { msg: "Credenciales incorrectas" },
        { status: 401 }
      );
    }

    const token = jwt.sign(
      { id: user.id },
      JWT_SECRET,
      { expiresIn: "1h" }
    );

    const usuario = {
      id: user.id,
      nombre:
        user.nombre ??
        user.nombre_usuario ??
        user.nombre_completo ??
        user.correo ??
        user.email ??
        "Usuario",
      email: user.correo ?? user.email ?? null,
    };

    return NextResponse.json({
      msg: "Inicio de sesión exitoso",
      token,
      usuario,
    });
  } catch (error) {
    console.error("Error en login:", error);
    return NextResponse.json(
      { msg: "Error en el servidor" },
      { status: 500 }
    );
  }
}
