"use client";

import { useState, ComponentPropsWithoutRef } from "react";
import { Eye, EyeOff } from "lucide-react";

interface InputCustomProps extends ComponentPropsWithoutRef<"input"> {
  isPassword?: boolean;
}

export default function InputCustom({
  isPassword,
  type,
  ...props
}: InputCustomProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div
      style={{
        position: "relative",
        display: "block",
        width: "100%",
      }}
    >
      <input
        {...props}
        type={
          isPassword
            ? showPassword
              ? "text"
              : "password"
            : type ?? "text"
        }
        style={{ width: "100%", paddingRight: "11px" }}
      />
      {isPassword && (
        <span
          onClick={() => setShowPassword((v) => !v)}
          style={{
            position: "absolute",
            right: "0px",
            top: "39%",
            transform: "translateY(-50%)",
            cursor: "pointer",
          }}
        >
          {showPassword ? (
            <EyeOff size={20} />
          ) : (
            <Eye size={20} />
          )}
        </span>
      )}
    </div>
  );
}
