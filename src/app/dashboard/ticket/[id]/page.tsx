import prisma from "@/lib/prisma"
import { notFound } from "next/navigation"
import TicketDetailClient from "./ticket-detail-client"

export default async function DashboardTicketPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ticket = await prisma.ticket.findUnique({
    where: { id },
    include: {
      category: true,
      creator: true,
      assignee: true,
      comments: {
        orderBy: { createdAt: 'asc' },
        include: { author: true }
      }
    }
  })

  if (!ticket) {
    notFound()
  }

  return <TicketDetailClient ticket={ticket} />
}
