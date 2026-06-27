import { Router } from "express";
import {
  login,
  logout,
  getMe,
  getAllProducts,
  getSingleProduct,
  getThreadMessagesController,
  getAllTickets,
  updateTicketStatus,
  deleteTicket,
  getChatThread,
  createChatThread,
  endChatThread,
  getMyTickets,
  cancelMyOrder,
} from "../controllers/user.js";
import { isAuthenticated } from "../middleware/auth.js";

const userRoutes: Router = Router();

// ─── Auth Routes ─────────────────────────────────────────────────────
userRoutes.post("/login", login);
userRoutes.post("/logout", logout);

// ─── Protected Routes ────────────────────────────────────────────────
userRoutes.get("/me", isAuthenticated, getMe);

// ─── Chat Thread Routes (Protected) ─────────────────────────────────
userRoutes.get("/chat/thread", isAuthenticated, getChatThread);
userRoutes.post("/chat/thread", isAuthenticated, createChatThread);
userRoutes.delete("/chat/thread", isAuthenticated, endChatThread);

// ─── Order Routes ───────────────────────────────────────────────────
userRoutes.post("/orders/:id/cancel", isAuthenticated, cancelMyOrder);

// ─── Product Routes (Public) ─────────────────────────────────────────
userRoutes.get("/products", getAllProducts);
userRoutes.get("/products/:slug", getSingleProduct);

// ─── Thread Messages (Protected) ────────────────────────────────────
userRoutes.get("/threads/:threadId/messages", isAuthenticated, getThreadMessagesController);

// ─── Ticket Routes ───────────────────────────────────────────────────
userRoutes.get("/tickets/me", isAuthenticated, getMyTickets);
userRoutes.get("/tickets", isAuthenticated, getAllTickets); // Admin use
userRoutes.patch("/tickets/:id", isAuthenticated, updateTicketStatus);
userRoutes.delete("/tickets/:id", isAuthenticated, deleteTicket);

export default userRoutes;