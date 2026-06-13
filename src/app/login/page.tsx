"use client"

import { useActionState } from "react"
import { loginAction } from "@/actions/auth"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(loginAction, null)

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-950 p-4">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/20 via-zinc-950 to-zinc-950"></div>
      
      <Card className="w-full max-w-md bg-zinc-900/50 border-zinc-800 backdrop-blur-xl relative z-10 shadow-2xl">
        <CardHeader className="space-y-1 pb-6">
          <CardTitle className="text-2xl font-bold tracking-tight text-zinc-50">Soporte Vivo</CardTitle>
          <CardDescription className="text-zinc-400">
            Ingresa tus credenciales de técnico para acceder al dashboard. (Usuario de prueba: admin@soportevivo.local / admin123)
          </CardDescription>
        </CardHeader>
        
        <form action={formAction}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-zinc-300">Email</Label>
              <input 
                id="email" 
                name="email" 
                type="email" 
                placeholder="admin@soportevivo.local (técnico)" 
                defaultValue="admin@soportevivo.local"
                required 
                className="bg-zinc-800/50 border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus-visible:ring-indigo-500 h-8 w-full min-w-0 rounded-lg border border-input px-2.5 py-1 text-base outline-none"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-zinc-300">Contraseña</Label>
              <input 
                id="password" 
                name="password" 
                type="password" 
                defaultValue="admin123"
                required 
                className="bg-zinc-800/50 border-zinc-700 text-zinc-100 focus-visible:ring-indigo-500 h-8 w-full min-w-0 rounded-lg border border-input px-2.5 py-1 text-base outline-none"
              />
            </div>

            {state?.error && (
              <div className="text-sm text-rose-500 font-medium">
                {state.error}
              </div>
            )}
          </CardContent>
          
          <CardFooter>
            <Button 
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white transition-colors" 
              type="submit" 
              disabled={isPending}
            >
              {isPending ? "Ingresando..." : "Ingresar al Dashboard"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}
