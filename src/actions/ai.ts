"use server"

import { analyzeTicket } from "@/lib/ollama"

export async function analyzeTicketAction(rawText: string) {
  if (!rawText || rawText.trim() === "") {
    throw new Error("El texto del ticket no puede estar vacío.")
  }
  
  // Call the Ollama wrapper
  const result = await analyzeTicket(rawText)
  
  return result
}
