import { ReactNode } from "react"
import Link from "next/link"
import { auth, signOut } from "@/auth"
import { Button } from "@/components/ui/button"
import { TicketIcon, LogOut, LayoutDashboard, Settings } from "lucide-react"
import { redirect } from "next/navigation"

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const session = await auth()

  // Defense in depth (ciberseguridad):
  // Aunque el middleware.ts ya redirige, validamos aquí también.
  // Si el middleware falla o es bypaseado, este check impide renderizar datos sensibles.
  if (!session || !session.user || session.user.role !== "TECHNICIAN") {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col md:flex-row text-zinc-100">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-zinc-900 border-r border-zinc-800 flex flex-col">
        <div className="p-4 border-b border-zinc-800">
          <h2 className="text-xl font-bold text-zinc-50 flex items-center">
            <TicketIcon className="mr-2 h-6 w-6 text-indigo-500" />
            Soporte Vivo
          </h2>
        </div>
        
        <div className="p-4 flex-1">
          <nav className="space-y-2">
            <Link href="/dashboard" className="flex items-center gap-2 px-3 py-2 bg-indigo-500/10 text-indigo-400 rounded-md font-medium border border-indigo-500/20">
              <LayoutDashboard className="h-5 w-5" />
              Tickets
            </Link>
            {/* Future items: Categories, KB */}
            <Link href="#" className="flex items-center gap-2 px-3 py-2 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/50 rounded-md font-medium transition-colors cursor-not-allowed opacity-50">
              <Settings className="h-5 w-5" />
              Configuración
            </Link>
          </nav>
        </div>

        <div className="p-4 border-t border-zinc-800">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center font-bold">
              {session?.user?.name?.charAt(0) || "T"}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-medium truncate">{session?.user?.name}</p>
              <p className="text-xs text-zinc-500 truncate">{session?.user?.email}</p>
            </div>
          </div>
          <form action={async () => {
            "use server"
            await signOut({ redirectTo: '/login' })
          }}>
            <Button variant="outline" className="w-full justify-start text-zinc-400 border-zinc-800 hover:text-zinc-100 hover:bg-zinc-800">
              <LogOut className="mr-2 h-4 w-4" />
              Cerrar Sesión
            </Button>
          </form>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  )
}
