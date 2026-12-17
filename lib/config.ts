const secret = process.env.JWT_SECRET;

if (!secret) {
  throw new Error(
    "JWT_SECRET no está definido. Configura la variable de entorno JWT_SECRET antes de iniciar la aplicación."
  );
}

export const JWT_SECRET = secret;
