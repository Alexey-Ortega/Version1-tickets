import { auth } from "@/auth";
import { NextResponse } from "next/server";

/**
 * Middleware de protección de rutas (estándar de Next.js + next-auth v5).
 * 
 * Esto asegura que el dashboard solo sea accesible por usuarios autenticados.
 * 
 * NOTA PARA CIBERSEGURIDAD:
 * - Esta es la primera línea de defensa.
 * - Middleware corre en el edge antes de que llegue al código de la página.
 * - Sin embargo, NUNCA confíes solo en middleware: siempre haz validación también
 *   dentro de las Server Actions y Server Components (defense in depth).
 * - Si alguien logra bypasear el middleware (ej. SSR directo, misconfig en deploy, etc.),
 *   las acciones y layouts deben seguir rechazando el acceso.
 */

export default auth((req) => {
  const isDashboard = req.nextUrl.pathname.startsWith("/dashboard");

  if (isDashboard && !req.auth) {
    const loginUrl = new URL("/login", req.nextUrl.origin);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
});

// Matcher optimizado: solo corremos lógica de auth en rutas del dashboard
// (excluyendo assets estáticos, api, etc.)
export const config = {
  matcher: ["/dashboard/:path*"],
};
