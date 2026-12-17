import pool from "@/lib/db";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import type { RegisterBody } from "@/types";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 6;

export async function POST(req: Request) {
  try {
    const { nombre, correo, contrasena } = (await req.json()) as RegisterBody;

    if (!nombre || !correo || !contrasena) {
      return NextResponse.json(
        { msg: "Nombre, correo y contraseña son requeridos" },
        { status: 400 }
      );
    }

    if (!EMAIL_REGEX.test(correo)) {
      return NextResponse.json(
        { msg: "El correo no tiene un formato válido" },
        { status: 400 }
      );
    }

    if (contrasena.length < MIN_PASSWORD_LENGTH) {
      return NextResponse.json(
        {
          msg: `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres`,
        },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(contrasena, 10);

    const result = await pool.query(
      "INSERT INTO usuarios (nombre, correo, contrasena) VALUES ($1, $2, $3) RETURNING id, nombre, correo",
      [nombre, correo, hashedPassword]
    );
    return NextResponse.json({
      msg: "Usuario registrado correctamente",
      user: result.rows[0],
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { msg: "Error al registrar el usuario" },
      { status: 500 }
    );
  }
}
