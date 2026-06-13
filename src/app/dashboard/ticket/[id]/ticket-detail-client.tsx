"use client"

import { useState } from "react"
import { addCommentAction, updateTicketStatusAction } from "@/actions/dashboard"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { formatDistanceToNow } from "date-fns"
import { es } from "date-fns/locale"
import { Bot, Send, ShieldAlert, Monitor, ArrowLeft } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

// Componente interactivo para el detalle
export default function TicketDetailClient({ ticket }: { ticket: any }) {
  const [commentContent, setCommentContent] = useState("")
  const [isInternal, setIsInternal] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const router = useRouter()

  const handleAddComment = async () => {
    setIsSubmitting(true)
    const res = await addCommentAction(ticket.id, commentContent, isInternal)
    if (res.success) {
      toast.success("Comentario añadido")
      setCommentContent("")
      router.refresh() // Refresca los datos del server component para ver el nuevo comentario
    } else {
      toast.error(res.error || "Error al comentar")
    }
    setIsSubmitting(false)
  }

  const handleStatusChange = async (newStatus: string) => {
    const res = await updateTicketStatusAction(ticket.id, newStatus)
    if (res.success) {
      toast.success("Estado actualizado")
      router.refresh() // Refresca para ver el nuevo estado inmediatamente
    } else {
      toast.error("Error al actualizar estado")
    }
  }

  const aiSuggestions = ticket.aiSuggestions ? JSON.parse(ticket.aiSuggestions) : []

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard">
          <Button variant="ghost" size="icon" className="text-zinc-400 hover:text-zinc-100">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <h1 className="text-2xl font-bold tracking-tight">Detalle del Ticket</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Col: Ticket content & chat */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader className="pb-4 border-b border-zinc-800">
              <div className="flex justify-between items-start">
                <CardTitle className="text-xl text-zinc-100">{ticket.title}</CardTitle>
                <Badge variant="outline" className="text-zinc-400 border-zinc-700">
                  {formatDistanceToNow(new Date(ticket.createdAt), { addSuffix: true, locale: es })}
                </Badge>
              </div>
              <CardDescription className="text-zinc-400 mt-2">
                Reportado por: {ticket.creator.email}
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              <div>
                <h3 className="text-sm font-medium text-zinc-500 mb-2">Descripción Estructurada (IA)</h3>
                <p className="text-zinc-300 whitespace-pre-wrap leading-relaxed">{ticket.description}</p>
              </div>
              <div className="p-4 rounded-md bg-zinc-950 border border-zinc-800">
                <h3 className="text-sm font-medium text-zinc-500 mb-2">Mensaje Original del Usuario</h3>
                <p className="text-zinc-400 text-sm whitespace-pre-wrap">{ticket.rawDescription}</p>
              </div>
            </CardContent>
          </Card>

          {/* Comments section */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              Conversación
              <span className="text-xs bg-zinc-800 text-zinc-300 px-2 py-1 rounded-full">{ticket.comments.length}</span>
            </h2>
            
            <div className="space-y-4 mb-6">
              {ticket.comments.map((comment: any) => (
                <Card key={comment.id} className={`bg-zinc-900/40 ${comment.isInternal ? 'border-amber-500/30 bg-amber-500/5' : 'border-zinc-800'}`}>
                  <CardHeader className="py-3 px-4 flex flex-row items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold text-white ${comment.isInternal ? 'bg-amber-600' : 'bg-indigo-600'}`}>
                        {comment.author.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-zinc-200">
                          {comment.author.name} {comment.isInternal && <Badge variant="outline" className="ml-2 bg-amber-500/10 text-amber-500 border-amber-500/20 text-[10px]">NOTA INTERNA</Badge>}
                        </p>
                        <p className="text-xs text-zinc-500">
                          {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true, locale: es })}
                        </p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="px-4 pb-4">
                    <p className="text-zinc-300 text-sm whitespace-pre-wrap">{comment.content}</p>
                  </CardContent>
                </Card>
              ))}
              {ticket.comments.length === 0 && (
                <p className="text-center text-zinc-500 py-4 text-sm">No hay comentarios en este ticket.</p>
              )}
            </div>

            <Card className="bg-zinc-900 border-zinc-800">
              <CardContent className="p-4">
                <Textarea 
                  placeholder="Escribe tu respuesta aquí..." 
                  className="min-h-[100px] mb-4 bg-zinc-950 border-zinc-800 focus-visible:ring-indigo-500"
                  value={commentContent}
                  onChange={(e) => setCommentContent(e.target.value)}
                />
                <div className="flex justify-between items-center">
                  <label className="flex items-center space-x-2 text-sm text-zinc-400 hover:text-zinc-300 cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="rounded border-zinc-700 bg-zinc-900 text-indigo-500 focus:ring-indigo-500"
                      checked={isInternal}
                      onChange={(e) => setIsInternal(e.target.checked)}
                    />
                    <span className="flex items-center gap-1">
                      <ShieldAlert className="h-4 w-4" />
                      Nota interna (oculta al usuario)
                    </span>
                  </label>
                  <Button 
                    onClick={handleAddComment} 
                    disabled={isSubmitting || commentContent.trim().length === 0}
                    className={`${isInternal ? 'bg-amber-600 hover:bg-amber-500' : 'bg-indigo-600 hover:bg-indigo-500'}`}
                  >
                    <Send className="mr-2 h-4 w-4" />
                    Enviar
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Sidebar Col: Meta, AI, Device */}
        <div className="space-y-6">
          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg">Gestión</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label className="text-zinc-400">Estado del Ticket</Label>
                <Select defaultValue={ticket.status} onValueChange={handleStatusChange}>
                  <SelectTrigger className="w-full bg-zinc-950 border-zinc-800 focus:ring-indigo-500">
                    <SelectValue placeholder="Selecciona estado" />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-900 border-zinc-800">
                    <SelectItem value="OPEN">Abierto</SelectItem>
                    <SelectItem value="IN_PROGRESS">En Progreso</SelectItem>
                    <SelectItem value="WAITING_USER">Esperando Respuesta</SelectItem>
                    <SelectItem value="RESOLVED">Resuelto</SelectItem>
                    <SelectItem value="CLOSED">Cerrado</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2 pt-2">
                <Label className="text-zinc-400">Prioridad</Label>
                <div className="flex">
                  <Badge variant="outline" className={`w-full justify-center py-1.5 ${
                    ticket.priority === 'URGENT' ? 'bg-rose-500/10 text-rose-500 border-rose-500/20' :
                    ticket.priority === 'HIGH' ? 'bg-orange-500/10 text-orange-500 border-orange-500/20' :
                    ticket.priority === 'MEDIUM' ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20' :
                    'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                  }`}>
                    {ticket.priority}
                  </Badge>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <Label className="text-zinc-400">Categoría</Label>
                <div className="flex">
                  <Badge variant="outline" className="w-full justify-center py-1.5 bg-zinc-800 text-zinc-300 border-zinc-700">
                    {ticket.category?.name || "Sin Categoría"}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {aiSuggestions.length > 0 && (
            <Card className="bg-indigo-950/20 border-indigo-500/20">
              <CardHeader className="pb-3">
                <CardTitle className="text-indigo-400 text-sm flex items-center">
                  <Bot className="h-4 w-4 mr-2" />
                  Sugerencias IA
                </CardTitle>
                <CardDescription className="text-xs text-indigo-400/70">
                  Acciones recomendadas enviadas al usuario
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {aiSuggestions.map((sug: string, i: number) => (
                    <li key={i} className="text-xs text-zinc-300 flex items-start leading-relaxed">
                      <span className="text-indigo-500 mr-2">•</span>
                      {sug}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center text-zinc-300">
                <Monitor className="h-4 w-4 mr-2" />
                Información del Equipo
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="text-xs">
                <span className="text-zinc-500 block mb-1">Sistema Operativo</span>
                <span className="text-zinc-300 font-mono">{ticket.deviceOS || "Desconocido"}</span>
              </div>
              <div className="text-xs">
                <span className="text-zinc-500 block mb-1">Navegador</span>
                <span className="text-zinc-300 font-mono break-all">{ticket.deviceBrowser || "Desconocido"}</span>
              </div>
              <div className="text-xs">
                <span className="text-zinc-500 block mb-1">Resolución</span>
                <span className="text-zinc-300 font-mono">{ticket.deviceResolution || "Desconocido"}</span>
              </div>
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
  )
}
