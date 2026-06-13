"use server"

import prisma from "@/lib/prisma"

export async function createTicketAction(data: {
  rawDescription: string,
  title: string,
  description: string,
  priority: string,
  category: string,
  suggestions: string[],
  deviceOS?: string,
  deviceBrowser?: string,
  deviceResolution?: string
}): Promise<{ success: true; ticketId: string } | { success: false; error: string }> {
  try {
    // Buscar la categoría sugerida o asignar "Otro"
    let dbCategory = await prisma.category.findFirst({
      where: { name: { equals: data.category } }
    })
    
    if (!dbCategory) {
      dbCategory = await prisma.category.findFirst({
        where: { name: 'Otro' }
      })
    }

    // Use the seeded test "normal user" (USER role) instead of creating anon on the fly.
    // Using upsert prevents race conditions if multiple tickets are created at the exact same time.
    // This gives you a predictable "normal user" for security testing.
    const normalUser = await prisma.user.upsert({
      where: { email: 'usuario@soportevivo.local' },
      update: {},
      create: {
        email: 'usuario@soportevivo.local',
        name: 'Usuario Normal',
        role: 'USER',
      },
    })

    const ticket = await prisma.ticket.create({
      data: {
        rawDescription: data.rawDescription,
        title: data.title,
        description: data.description,
        priority: data.priority,
        aiSuggestions: JSON.stringify(data.suggestions),
        deviceOS: data.deviceOS,
        deviceBrowser: data.deviceBrowser,
        deviceResolution: data.deviceResolution,
        creatorId: normalUser.id,
        categoryId: dbCategory?.id
      }
    })

    return { success: true, ticketId: ticket.id }
  } catch (error) {
    console.error("Error creating ticket:", error)
    return { success: false, error: "No se pudo crear el ticket." }
  }
}
