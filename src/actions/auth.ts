"use server"

import { signIn } from "@/auth"
import { AuthError } from "next-auth"
import { redirect } from "next/navigation"

export async function loginAction(prevState: any, formData: FormData) {
  const data = Object.fromEntries(formData);
  try {
    const result = await signIn("credentials", {
      ...data,
      redirect: false,
    })

    if (result?.error) {
      return { error: "Credenciales inválidas." }
    }

    // Successful login - redirect to dashboard
    redirect("/dashboard")
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case "CredentialsSignin":
          return { error: "Credenciales inválidas." }
        default:
          return { error: "Ocurrió un error. Inténtalo de nuevo." }
      }
    }
    // Re-throw redirect errors and others so Next.js can handle them
    throw error
  }
}
