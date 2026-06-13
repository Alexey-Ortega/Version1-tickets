"use server"

import prisma from "@/lib/prisma"
import { revalidatePath } from "next/cache"
import { auth } from "@/auth"

export async function addCommentAction(ticketId: string, content: string, isInternal: boolean) {
  const session = await auth()
  if (!session || !session.user || session.user.role !== 'TECHNICIAN') {
    return { success: false, error: "No autorizado" }
  }

  if (!content || content.trim() === "") return { success: false, error: "Comentario vacío" }

  try {
    await prisma.comment.create({
      data: {
        content,
        isInternal,
        ticketId,
        authorId: session.user.id as string
      }
    })
    
    // Si el ticket estaba esperando respuesta y respondemos nosotros, lo pasamos a IN_PROGRESS
    // Esto es un comportamiento opcional
    revalidatePath(`/dashboard/ticket/${ticketId}`)
    revalidatePath(`/ticket/${ticketId}`)
    
    return { success: true }
  } catch (e) {
    return { success: false, error: "Error al añadir el comentario" }
  }
}

export async function updateTicketStatusAction(ticketId: string, newStatus: string) {
  const session = await auth()
  if (!session || !session.user || session.user.role !== 'TECHNICIAN') {
    return { success: false, error: "No autorizado" }
  }

  try {
    await prisma.ticket.update({
      where: { id: ticketId },
      data: { status: newStatus }
    })
    
    revalidatePath(`/dashboard/ticket/${ticketId}`)
    revalidatePath(`/ticket/${ticketId}`)
    revalidatePath('/dashboard')
    
    return { success: true }
  } catch (e) {
    return { success: false, error: "Error al actualizar estado" }
  }
}
