import prisma from "@/lib/prisma"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatDistanceToNow } from "date-fns"
import { es } from "date-fns/locale"
import { AlertCircle, Clock, CheckCircle2, Inbox } from "lucide-react"

export default async function DashboardPage() {
  const tickets = await prisma.ticket.findMany({
    orderBy: { createdAt: 'desc' },
    include: { category: true, creator: true }
  })

  const stats = {
    total: tickets.length,
    open: tickets.filter(t => t.status === 'OPEN').length,
    inProgress: tickets.filter(t => t.status === 'IN_PROGRESS' || t.status === 'WAITING_USER').length,
    urgent: tickets.filter(t => t.priority === 'URGENT' && t.status !== 'RESOLVED' && t.status !== 'CLOSED').length
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'URGENT': return "bg-rose-500/10 text-rose-500 border-rose-500/20"
      case 'HIGH': return "bg-orange-500/10 text-orange-500 border-orange-500/20"
      case 'MEDIUM': return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20"
      default: return "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'OPEN': return "Abierto"
      case 'IN_PROGRESS': return "En Progreso"
      case 'WAITING_USER': return "Esperando"
      case 'RESOLVED': return "Resuelto"
      case 'CLOSED': return "Cerrado"
      default: return status
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Panel de Tickets</h1>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-zinc-400">Total Tickets</CardTitle>
            <Inbox className="h-4 w-4 text-zinc-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-zinc-100">{stats.total}</div>
          </CardContent>
        </Card>
        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-zinc-400">Abiertos Nuevos</CardTitle>
            <AlertCircle className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-500">{stats.open}</div>
          </CardContent>
        </Card>
        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-zinc-400">En Atención</CardTitle>
            <Clock className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-500">{stats.inProgress}</div>
          </CardContent>
        </Card>
        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-zinc-400">Urgentes Pendientes</CardTitle>
            <AlertCircle className="h-4 w-4 text-rose-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-rose-500">{stats.urgent}</div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-zinc-900 border-zinc-800">
        <CardHeader>
          <CardTitle>Tickets Recientes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative w-full overflow-auto">
            <table className="w-full caption-bottom text-sm text-left">
              <thead className="[&_tr]:border-b border-zinc-800">
                <tr className="border-b transition-colors hover:bg-zinc-800/50 data-[state=selected]:bg-zinc-800">
                  <th className="h-12 px-4 text-left align-middle font-medium text-zinc-400">Estado</th>
                  <th className="h-12 px-4 text-left align-middle font-medium text-zinc-400">Prioridad</th>
                  <th className="h-12 px-4 text-left align-middle font-medium text-zinc-400">Título</th>
                  <th className="h-12 px-4 text-left align-middle font-medium text-zinc-400">Categoría</th>
                  <th className="h-12 px-4 text-left align-middle font-medium text-zinc-400">Creado</th>
                </tr>
              </thead>
              <tbody className="[&_tr:last-child]:border-0">
                {tickets.map((ticket) => (
                  <tr key={ticket.id} className="border-b border-zinc-800/50 transition-colors hover:bg-zinc-800/50">
                    <td className="p-4 align-middle">
                      <Badge variant="outline" className="bg-zinc-950">
                        {getStatusText(ticket.status)}
                      </Badge>
                    </td>
                    <td className="p-4 align-middle">
                      <Badge variant="outline" className={getPriorityColor(ticket.priority)}>
                        {ticket.priority}
                      </Badge>
                    </td>
                    <td className="p-4 align-middle font-medium text-zinc-200">
                      <Link href={`/dashboard/ticket/${ticket.id}`} className="hover:text-indigo-400 transition-colors">
                        {ticket.title}
                      </Link>
                    </td>
                    <td className="p-4 align-middle text-zinc-400">
                      {ticket.category?.name || "N/A"}
                    </td>
                    <td className="p-4 align-middle text-zinc-500">
                      {formatDistanceToNow(ticket.createdAt, { addSuffix: true, locale: es })}
                    </td>
                  </tr>
                ))}
                {tickets.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-4 text-center text-zinc-500 h-24">
                      No hay tickets registrados.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
