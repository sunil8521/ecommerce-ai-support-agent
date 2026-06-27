import { prisma } from "../lib/prisma.js";

// ─── Create Support Ticket ──────────────────────────────────────────
export async function createSupportTicket(data: {
  threadId: string;
  reason: string;
  userId?: string;
  status?: "OPEN" | "ASSIGNED" | "WAITING_FOR_CUSTOMER" | "RESOLVED" | "CLOSED";
}) {
  return prisma.supportTicket.create({
    data: {
      threadId: data.threadId,
      reason: data.reason,
      userId: data.userId || null,
      status: data.status || "OPEN",
    },
  });
}

// ─── Get All Support Tickets ─────────────────────────────────────────
export async function getAllTickets() {
  return prisma.supportTicket.findMany({
    include: {
      user: {
        select: {
          fullName: true,
          email: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

// ─── Get Tickets by User ID ──────────────────────────────────────────
export async function getTicketsByUserId(userId: string) {
  return prisma.supportTicket.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
}

// ─── Update Ticket Status ───────────────────────────────────────────
export async function updateTicketStatus(
  ticketId: string,
  status: "OPEN" | "ASSIGNED" | "WAITING_FOR_CUSTOMER" | "RESOLVED" | "CLOSED"
) {
  return prisma.supportTicket.update({
    where: { id: ticketId },
    data: { status },
  });
}

// ─── Get Ticket by ID ───────────────────────────────────────────────
export async function getTicketById(ticketId: string) {
  return prisma.supportTicket.findUnique({
    where: { id: ticketId },
    include: {
      user: {
        select: {
          fullName: true,
          email: true,
        },
      },
    },
  });
}

// ─── Delete tickets by threadId (cleanup on end chat) ────────────────
export async function deleteTicketsByThreadId(threadId: string) {
  return prisma.supportTicket.deleteMany({
    where: { threadId },
  });
}

// ─── Get active ticket for a user (one ticket per user) ──────────────
export async function getActiveTicketByUserId(userId: string) {
  return prisma.supportTicket.findFirst({
    where: {
      userId,
      status: { in: ["OPEN", "ASSIGNED", "WAITING_FOR_CUSTOMER"] },
    },
  });
}
