import type { Request, Response, NextFunction } from "express";
import ERROR_CLASS, { ASYNC_HANDLER } from "../error/error.js";
import { prisma } from "../lib/prisma.js";
import jwt from "jsonwebtoken";
import { getAllProducts as getAllProductsService, getProductBySlug } from "../services/product.service.js";
import { getOrdersByUserId } from "../services/order.service.js";
import { getThreadMessages, saveMessageToDb } from "../services/thread.service.js";
import { getAllTickets as getAllTicketsService, updateTicketStatus as updateTicketStatusService, deleteTicketsByThreadId, getTicketById, getTicketsByUserId } from "../services/ticket.service.js";
import { razorpay } from "./payment.js";
import { mongoClient } from "../lib/llmCheckpoint.js";
import crypto from "crypto";
import { emitSocketEvent } from "../socket.js"
const JWT_SECRET = process.env.JWT_SECRET || "super-secret-key-change-in-prod";
const JWT_EXPIRES_IN = "7d";

// ─── Helper: generate JWT & set cookie ───────────────────────────────
const sendToken = (res: Response, userId: string, statusCode: number) => {
  const token = jwt.sign({ id: userId }, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });

  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });

  return res.status(statusCode).json({
    success: true,
    token,
  });
};



// ─── POST /api/login ─────────────────────────────────────────────────
export const login = ASYNC_HANDLER(
  async (req: Request, res: Response, next: NextFunction) => {
    const { email, password } = req.body;

    if (!email || !password) {
      return next(new ERROR_CLASS(400, "Please provide email and password"));
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return next(new ERROR_CLASS(401, "Invalid email or password"));
    }

    const isMatch = password === user.password;
    if (!isMatch) {
      return next(new ERROR_CLASS(401, "Invalid email or password"));
    }

    sendToken(res, user.id, 200);
  }
);

// ─── GET /api/me ─────────────────────────────────────────────────────
export const getMe = ASYNC_HANDLER(
  async (req: Request, res: Response, next: NextFunction) => {
    // req.user is set by the auth middleware
    const userId = req.user!.id;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    if (!user) {
      return next(new ERROR_CLASS(404, "User not found"));
    }

    // Get orders via service
    const orders = await getOrdersByUserId(userId);

    res.status(200).json({ success: true, user: { ...user, orders } });
  }
);

// ─── POST /api/orders/:id/cancel ─────────────────────────────────────
export const cancelMyOrder = ASYNC_HANDLER(
  async (req: Request, res: Response, next: NextFunction) => {
    const orderId = req.params.id;
    const userId = req.user!.id;

    const order = await prisma.order.findUnique({ 
      where: { id: orderId },
      include: { payments: true } 
    });
    
    if (!order) return next(new ERROR_CLASS(404, "Order not found"));
    if (order.userId !== userId) return next(new ERROR_CLASS(403, "Not authorized"));
    if (order.status === "DELIVERED" || order.status === "CANCELLED") {
       return next(new ERROR_CLASS(400, "Cannot cancel this order."));
    }

    // Handle Razorpay Refund if payment is COMPLETED
    const completedPayment = order.payments.find(p => p.status === "COMPLETED" && p.razorpayPaymentId);
    
    if (completedPayment) {
      try {
        // Issue refund via Razorpay API
        await razorpay.payments.refund(completedPayment.razorpayPaymentId!, {
           amount: completedPayment.amount * 100 // Convert back to paise
        });
        
        // Update payment status to REFUNDED in DB
        await prisma.payment.update({
          where: { id: completedPayment.id },
          data: { status: "REFUNDED" }
        });
      } catch (err: any) {
        console.error("Razorpay Refund Error:", err);
        return next(new ERROR_CLASS(500, "Order cancelled, but refund failed. Please contact support."));
      }
    }

    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: { status: "CANCELLED" },
      include: { payments: true }
    });

    res.status(200).json({ success: true, order: updatedOrder });
  }
);

// ─── GET /api/products ───────────────────────────────────────────────
export const getAllProducts = ASYNC_HANDLER(
  async (req: Request, res: Response) => {
    const products = await getAllProductsService();
    res.status(200).json({ success: true, count: products.length, products });
  }
);

// ─── GET /api/products/:slug ─────────────────────────────────────────
export const getSingleProduct = ASYNC_HANDLER(
  async (req: Request, res: Response, next: NextFunction) => {
    const slug = req.params.slug as string;
    const product = await getProductBySlug(slug);

    if (!product) {
      return next(new ERROR_CLASS(404, "Product not found"));
    }

    res.status(200).json({ success: true, product });
  }
);

// ─── POST /api/logout ────────────────────────────────────────────────
export const logout = ASYNC_HANDLER(
  async (req: Request, res: Response) => {
    res.cookie("token", "", {
      httpOnly: true,
      expires: new Date(0),
    });

    res.status(200).json({ success: true, message: "Logged out successfully" });
  }
);

// ─── GET /api/threads/:threadId/messages ─────────────────────────────
export const getThreadMessagesController = ASYNC_HANDLER(
  async (req: Request, res: Response) => {
    const threadId = req.params.threadId as string;
    const messages = await getThreadMessages(threadId);
    res.status(200).json({ success: true, messages });
  }
);

// ─── GET /api/tickets ────────────────────────────────────────────────
export const getAllTickets = ASYNC_HANDLER(
  async (req: Request, res: Response) => {
    const tickets = await getAllTicketsService();
    res.status(200).json({ success: true, tickets });
  }
);

// ─── GET /api/tickets/me ─────────────────────────────────────────────
export const getMyTickets = ASYNC_HANDLER(
  async (req: Request, res: Response) => {
    const userId = req.user!.id;
    const tickets = await getTicketsByUserId(userId);
    res.status(200).json({ success: true, tickets });
  }
);

// ─── PATCH /api/tickets/:id ──────────────────────────────────────────
export const updateTicketStatus = ASYNC_HANDLER(
  async (req: Request, res: Response, next: NextFunction) => {
    const id = req.params.id as string;
    const { status } = req.body;

    if (!status || !["OPEN", "ASSIGNED", "WAITING_FOR_CUSTOMER", "RESOLVED", "CLOSED"].includes(status)) {
      return next(new ERROR_CLASS(400, "Invalid status"));
    }

    const ticket = await updateTicketStatusService(id, status);

    // Admin takes over — notify the user seamlessly
    if (status === "ASSIGNED") {
      const msg = "Customer Care has joined the chat. A human agent will assist you now.";
      await saveMessageToDb(ticket.threadId, "system", msg);
      
      emitSocketEvent(ticket.threadId, "ticket-assigned", {
        message: msg,
        checkPointId: ticket.threadId,
      });
    }

    // If ticket is resolved, automatically notify user to close chat
    if (status === "RESOLVED") {
      const msg = "Your issue has been RESOLVED by Customer Care. Please click 'End Chat' to close.";
      await saveMessageToDb(ticket.threadId, "system", msg);

      // Notify the user via socket
      emitSocketEvent(ticket.threadId, "ticket-resolved", {
        message: msg,
        checkPointId: ticket.threadId,
      });

      // Delete ONLY the AI conversation state from MongoDB checkpoints
      const db = mongoClient.db();
      await Promise.all([
        db.collection("checkpoints").deleteMany({ thread_id: ticket.threadId }),
        db.collection("checkpoint_writes").deleteMany({ thread_id: ticket.threadId }),
      ]);

      // DO NOT delete the ticket
      // DO NOT clear user's chatCheckPoint yet (user must click End Chat to close the widget)
    }

    res.status(200).json({ success: true, ticket });
  }
);

// ─── GET /api/chat/thread — get thread for logged-in user ────────────
export const getChatThread = ASYNC_HANDLER(
  async (req: Request, res: Response) => {
    const userId = req.user!.id;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { chatCheckPoint: true },
    });

    if (user?.chatCheckPoint) {
      const activeTicket = await prisma.supportTicket.findFirst({
        where: { threadId: user.chatCheckPoint },
        orderBy: { createdAt: 'desc' }
      });
      return res.status(200).json({ 
        success: true, 
        threadId: user.chatCheckPoint, 
        isAssignedToHuman: activeTicket?.status === "ASSIGNED",
        isResolved: activeTicket?.status === "RESOLVED" || activeTicket?.status === "CLOSED"
      });
    }

    res.status(200).json({ success: true, threadId: null, isAssignedToHuman: false, isResolved: false });
  }
);

// ─── POST /api/chat/thread — create new thread for logged-in user ────
export const createChatThread = ASYNC_HANDLER(
  async (req: Request, res: Response) => {
    const userId = req.user!.id;

    const newThreadId = crypto.randomBytes(8).toString("hex");

    await prisma.user.update({
      where: { id: userId },
      data: { chatCheckPoint: newThreadId },
    });

    res.status(200).json({ success: true, threadId: newThreadId });
  }
);

// ─── DELETE /api/chat/thread — end chat, clear thread from user profile
export const endChatThread = ASYNC_HANDLER(
  async (req: Request, res: Response) => {
    const userId = req.user!.id;

    // Get the current thread ID before clearing it
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { chatCheckPoint: true },
    });

    if (user?.chatCheckPoint) {
      // Delete AI state from MongoDB
      const db = mongoClient.db();
      await Promise.all([
        db.collection("checkpoints").deleteMany({ thread_id: user.chatCheckPoint }),
        db.collection("checkpoint_writes").deleteMany({ thread_id: user.chatCheckPoint }),
      ]);

      // Instead of deleting, mark any associated support tickets as RESOLVED
      await prisma.supportTicket.updateMany({
        where: { threadId: user.chatCheckPoint },
        data: { status: "RESOLVED" }
      });

      // Notify the admin room to refresh their ticket list
      emitSocketEvent("admin-room", "ticket-updated", { threadId: user.chatCheckPoint, status: "RESOLVED" });
      
      // Also notify the specific thread room so the active admin chat UI can lock instantly
      emitSocketEvent(user.chatCheckPoint, "ticket-resolved", {
        message: "The customer has ended the chat.",
        checkPointId: user.chatCheckPoint,
      });
    }

    // Clear the chatCheckPoint from user profile
    await prisma.user.update({
      where: { id: userId },
      data: { chatCheckPoint: null },
    });

    res.status(200).json({ success: true, message: "Chat ended successfully" });
  }
);

// ─── DELETE /api/tickets/:id — admin deletes a ticket ────────────────
export const deleteTicket = ASYNC_HANDLER(
  async (req: Request, res: Response, next: NextFunction) => {
    const id = req.params.id as string;

    const ticket = await getTicketById(id);
    if (!ticket) {
      return next(new ERROR_CLASS(404, "Ticket not found"));
    }

    // Notify the user their chat is ending
    emitSocketEvent(ticket.threadId, "ticket-resolved", {
      message: "This support session has been closed by an admin.",
      checkPointId: ticket.threadId,
    });

    // Clean up MongoDB checkpoint data
    const db = mongoClient.db();
    await Promise.all([
      db.collection("checkpoints").deleteMany({ thread_id: ticket.threadId }),
      db.collection("checkpoint_writes").deleteMany({ thread_id: ticket.threadId }),
    ]);

    // Delete the ticket
    await deleteTicketsByThreadId(ticket.threadId);

    // Clear the user's chatCheckPoint
    if (ticket.userId) {
      await prisma.user.update({
        where: { id: ticket.userId },
        data: { chatCheckPoint: null },
      });
    }

    res.status(200).json({ success: true, message: "Ticket deleted successfully" });
  }
);
