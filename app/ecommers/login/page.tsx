"use client";

import React, { Suspense } from "react";
import LoginForm from "../../components/LoginForm";
import "../../styles/auth.css";

export default function LoginPage() {
  return (
    <div className="auth-shell">
      <Suspense fallback={<div className="auth-shell">Cargando...</div>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
