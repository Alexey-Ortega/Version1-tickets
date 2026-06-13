"use client"

import { useState } from "react"
import { analyzeTicketAction } from "@/actions/ai"
import { createTicketAction } from "@/actions/tickets"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { Loader2, ArrowRight, CheckCircle2, Bot } from "lucide-react"
import Link from "next/link"

export default function HomePage() {
  const [rawText, setRawText] = useState("")
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [previewData, setPreviewData] = useState<any>(null)
  const [createdTicketId, setCreatedTicketId] = useState<string | null>(null)

  const handleAnalyze = async () => {
    if (rawText.trim().length < 10) {
      toast.error("Por favor, describe tu problema con más detalle (mínimo 10 caracteres).")
      return
    }

    setIsAnalyzing(true)
    try {
      const result = await analyzeTicketAction(rawText)
      setPreviewData({ ...result, rawDescription: rawText })
      toast.success("Análisis completado")
    } catch (error) {
      toast.error("Error al analizar el ticket.")
      console.error(error)
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleConfirmSubmit = async () => {
    setIsSubmitting(true)
    try {
      // Collect basic device info
      const deviceOS = navigator.platform
      const deviceBrowser = navigator.userAgent
      const deviceResolution = `${window.screen.width}x${window.screen.height}`

      const result = await createTicketAction({
        ...previewData,
        deviceOS,
        deviceBrowser,
        deviceResolution
      })

      if (result.success) {
        setCreatedTicketId(result.ticketId)
        setPreviewData(null)
        setRawText("")
      } else {
        toast.error(result.error)
      }
    } catch (error) {
      toast.error("Error al crear el ticket.")
    } finally {
      setIsSubmitting(false)
    }
  }

  if (createdTicketId) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-950 p-4 text-zinc-100">
        <Card className="w-full max-w-lg bg-zinc-900/50 border-zinc-800 backdrop-blur-xl relative z-10 text-center py-8">
          <div className="flex justify-center mb-6">
            <CheckCircle2 className="h-20 w-20 text-emerald-500" />
          </div>
          <CardTitle className="text-3xl mb-2 text-zinc-50">¡Ticket Creado!</CardTitle>
          <CardDescription className="text-lg text-zinc-400 mb-8">
            Tu reporte ha sido registrado exitosamente.
          </CardDescription>
          <div className="bg-zinc-950/50 rounded-lg p-4 max-w-xs mx-auto mb-8 border border-zinc-800">
            <p className="text-sm text-zinc-500 mb-1">ID del Ticket (guarda esto para consultar después)</p>
            <p className="font-mono text-xl text-indigo-400 break-all">{createdTicketId}</p>
            <p className="font-mono text-sm text-zinc-400 mt-1">({createdTicketId.slice(-8).toUpperCase()})</p>
          </div>

          <div className="space-y-3 w-full max-w-xs mx-auto">
            <Link
              href={`/ticket/${createdTicketId}`}
              className="block w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-md text-center transition-colors"
            >
              Ver estado de mi ticket
            </Link>
            <Button 
              onClick={() => setCreatedTicketId(null)} 
              variant="outline"
              className="w-full bg-transparent border-zinc-700 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
            >
              Crear otro ticket
            </Button>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-indigo-500/30">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/20 via-zinc-950 to-zinc-950"></div>
      
      <main className="relative z-10 max-w-4xl mx-auto px-4 py-20 flex flex-col items-center">
        <div className="text-center mb-12 space-y-4">
          <div className="inline-flex items-center justify-center p-3 bg-indigo-500/10 rounded-2xl mb-4 border border-indigo-500/20">
            <Bot className="h-8 w-8 text-indigo-400" />
          </div>
          <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight text-zinc-50">
            Soporte Vivo
          </h1>
          <p className="text-xl text-zinc-400 max-w-2xl mx-auto">
            Describe tu problema técnico con tus propias palabras. Nuestra IA lo estructurará para que el técnico lo resuelva más rápido.
          </p>
        </div>

        {!previewData ? (
          <Card className="w-full bg-zinc-900/60 border-zinc-800/80 backdrop-blur-xl shadow-2xl overflow-hidden transition-all">
            <CardHeader className="bg-zinc-900/40 border-b border-zinc-800/50 pb-6">
              <CardTitle className="text-zinc-100 flex items-center text-xl">
                ¿Qué problema tienes?
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <Textarea
                placeholder="Ejemplo: Mi computadora está muy lenta desde ayer, y cuando intento abrir Word me sale un error de memoria."
                className="min-h-[200px] text-lg bg-zinc-950/50 border-zinc-800 text-zinc-100 placeholder:text-zinc-600 focus-visible:ring-indigo-500 resize-none"
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
              />
            </CardContent>
            <CardFooter className="bg-zinc-900/40 border-t border-zinc-800/50 pt-6">
              <Button 
                onClick={handleAnalyze} 
                disabled={isAnalyzing || rawText.length === 0}
                className="w-full py-6 text-lg bg-indigo-600 hover:bg-indigo-500 text-white transition-all duration-300 shadow-[0_0_20px_-5px_rgba(99,102,241,0.5)] hover:shadow-[0_0_25px_-5px_rgba(99,102,241,0.6)]"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Analizando con IA...
                  </>
                ) : (
                  <>
                    Analizar y Crear Ticket
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </>
                )}
              </Button>
            </CardFooter>
          </Card>
        ) : (
          <div className="w-full grid md:grid-cols-3 gap-6 animate-in slide-in-from-bottom-8 duration-500">
            <div className="md:col-span-2">
              <Card className="h-full bg-zinc-900/60 border-zinc-800/80 backdrop-blur-xl shadow-xl">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-zinc-100">Vista Previa del Ticket</CardTitle>
                    <Badge variant="outline" className="bg-indigo-500/10 text-indigo-400 border-indigo-500/20">
                      Estructurado por IA
                    </Badge>
                  </div>
                  <CardDescription className="text-zinc-400">
                    Así es como el técnico verá tu reporte. Puedes ajustar el título o descripción si lo deseas.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label className="text-zinc-400">Título</Label>
                    <Input 
                      value={previewData.title}
                      onChange={(e) => setPreviewData({...previewData, title: e.target.value})}
                      className="bg-zinc-950/50 border-zinc-800 text-zinc-100 focus-visible:ring-indigo-500 font-medium text-lg"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-zinc-400">Descripción Técnica</Label>
                    <Textarea 
                      value={previewData.description}
                      onChange={(e) => setPreviewData({...previewData, description: e.target.value})}
                      className="min-h-[150px] bg-zinc-950/50 border-zinc-800 text-zinc-200 focus-visible:ring-indigo-500"
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
            
            <div className="space-y-6">
              <Card className="bg-zinc-900/60 border-zinc-800/80 backdrop-blur-xl">
                <CardContent className="pt-6 space-y-4">
                  <div>
                    <p className="text-sm text-zinc-500 mb-1">Categoría Detectada</p>
                    <Badge className="bg-zinc-800 text-zinc-200 hover:bg-zinc-700">{previewData.category}</Badge>
                  </div>
                  <div>
                    <p className="text-sm text-zinc-500 mb-1">Prioridad Sugerida</p>
                    <Badge className={
                      previewData.priority === 'URGENT' ? 'bg-rose-500/20 text-rose-400' :
                      previewData.priority === 'HIGH' ? 'bg-orange-500/20 text-orange-400' :
                      previewData.priority === 'MEDIUM' ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-emerald-500/20 text-emerald-400'
                    }>
                      {previewData.priority}
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              {previewData.suggestions && previewData.suggestions.length > 0 && (
                <Card className="bg-indigo-950/20 border-indigo-500/20 backdrop-blur-xl">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-indigo-400 text-sm flex items-center">
                      <Bot className="h-4 w-4 mr-2" />
                      Sugerencias Inmediatas
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3">
                      {previewData.suggestions.map((sug: string, i: number) => (
                        <li key={i} className="text-sm text-zinc-300 flex items-start">
                          <span className="text-indigo-500 mr-2">•</span>
                          {sug}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}

              <div className="space-y-3">
                <Button 
                  onClick={handleConfirmSubmit} 
                  disabled={isSubmitting}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium"
                >
                  {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <CheckCircle2 className="h-4 w-4 mr-2" />}
                  Confirmar y Enviar
                </Button>
                <Button 
                  onClick={() => setPreviewData(null)} 
                  variant="outline"
                  className="w-full bg-transparent border-zinc-700 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
                >
                  Volver a editar
                </Button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
