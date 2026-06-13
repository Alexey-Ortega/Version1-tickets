import prisma from "@/lib/prisma"
import { notFound } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { formatDistanceToNow } from "date-fns"
import { es } from "date-fns/locale"

export default async function PublicTicketPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ticket = await prisma.ticket.findUnique({
    where: { id },
    include: {
      category: true,
      comments: {
        where: { isInternal: false },
        orderBy: { createdAt: 'asc' },
        include: { author: true }
      }
    }
  })

  if (!ticket) {
    notFound()
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'OPEN': return <Badge className="bg-blue-500 hover:bg-blue-600 text-white">Abierto</Badge>
      case 'IN_PROGRESS': return <Badge className="bg-indigo-500 hover:bg-indigo-600 text-white">En Progreso</Badge>
      case 'WAITING_USER': return <Badge className="bg-amber-500 hover:bg-amber-600 text-white">Esperando Respuesta</Badge>
      case 'RESOLVED': return <Badge className="bg-emerald-500 hover:bg-emerald-600 text-white">Resuelto</Badge>
      case 'CLOSED': return <Badge className="bg-zinc-500 hover:bg-zinc-600 text-white">Cerrado</Badge>
      default: return <Badge>{status}</Badge>
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 p-4 pt-12">
      <main className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-zinc-50 mb-2">Estado del Ticket</h1>
            <p className="text-zinc-400 font-mono text-sm">ID: {ticket.id}</p>
          </div>
          {getStatusBadge(ticket.status)}
        </div>

        <Card className="bg-zinc-900/60 border-zinc-800">
          <CardHeader>
            <div className="flex justify-between items-start">
              <CardTitle className="text-xl text-zinc-100">{ticket.title}</CardTitle>
              {ticket.category && (
                <Badge variant="outline" className="text-zinc-300 border-zinc-700">
                  {ticket.category.name}
                </Badge>
              )}
            </div>
            <CardDescription className="text-zinc-400">
              Creado hace {formatDistanceToNow(ticket.createdAt, { addSuffix: true, locale: es })}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-zinc-300 whitespace-pre-wrap">{ticket.description}</p>
          </CardContent>
        </Card>

        {ticket.comments.length > 0 && (
          <div className="space-y-4 mt-8">
            <h2 className="text-xl font-semibold text-zinc-100 mb-4">Actualizaciones</h2>
            {ticket.comments.map(comment => (
              <Card key={comment.id} className="bg-zinc-900/40 border-zinc-800">
                <CardHeader className="py-3 px-4 flex flex-row items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-bold text-white">
                    {comment.author.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-zinc-200">{comment.author.name}</p>
                    <p className="text-xs text-zinc-500">
                      {formatDistanceToNow(comment.createdAt, { addSuffix: true, locale: es })}
                    </p>
                  </div>
                </CardHeader>
                <CardContent className="px-4 pb-4">
                  <p className="text-zinc-300 text-sm">{comment.content}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
