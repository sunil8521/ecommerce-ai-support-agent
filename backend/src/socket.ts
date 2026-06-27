import { Server as HttpServer } from "http";
import { Server, Socket } from "socket.io";
import { queryProcessingQueue } from "./queues/documentQueue.js";
import jwt from "jsonwebtoken";
import { getCompiledGraph } from "./lib/llmInit.js";
import { Command, isInterrupted, INTERRUPT } from "@langchain/langgraph";
import { prisma } from "./lib/prisma.js";
import { saveMessageToDb } from "./services/thread.service.js";
let io: Server;

// ─── Socket Emit Helper ─────────────────────────────────────────────────
export function emitSocketEvent(roomId: string, eventName: string, data: any) {
  if (io) {
    io.to(roomId).emit(eventName, data);
  }
}



// Extend Socket to include authenticated user ID
interface AuthenticatedSocket extends Socket {
  userId: string | null;
}

export class InitSocketServer {
  constructor(server: HttpServer) {
    io = new Server(server, {
      cors: {
        origin:[ process.env.FRONTEND_URL!],
        credentials: true,
      },
    });

    this.initializeEvents();
  }

  private initializeEvents() {
    io.on("connection", async (rawSocket: Socket) => {
      const socket = rawSocket as AuthenticatedSocket;
      console.log(`🟢 Client Connected: ${socket.id}`);

      // ─── Extract user from cookie token on handshake ──────────
      socket.userId = null;

      try {
        const cookies = socket.handshake.headers.cookie;
        if (cookies) {
          const parsed = Object.fromEntries(
            cookies.split(";").map(c => {
              const [key, ...val] = c.trim().split("=");
              return [key, val.join("=")];
            })
          );
          if (parsed.token) {
            const decoded = jwt.verify(parsed.token, process.env.JWT_SECRET!) as { id: string };
            socket.userId = decoded.id;
          }
        }
      } catch (err) {
        console.log(`🔑 Socket ${socket.id}: No valid auth token (guest)`);
      }

      // ─── Join/Leave specific rooms (chat thread or admin) ──────────
      socket.on("join-room", (roomId: string) => {
        socket.join(roomId);
        console.log(`👤 Client ${socket.id} joined room: ${roomId}`);
      });

      socket.on("leave-room", (roomId: string) => {
        socket.leave(roomId);
        console.log(`👋 Client ${socket.id} left room: ${roomId}`);
      });

      // ─── Handle incoming chat messages ────────────────────────
      socket.on("message-receive", async ({ userMessage, checkPointId }: { userMessage: string, checkPointId: string }) => {
        if (!socket.rooms.has(checkPointId)) {
          socket.join(checkPointId);
        }

        // Save the user's message to MongoDB
        await saveMessageToDb(checkPointId, "user", userMessage);

        try {
          const activeTicket = await prisma.supportTicket.findFirst({
            where: { threadId: checkPointId, status: "ASSIGNED" },
          });

          if (activeTicket) {
            // Bypass AI: broadcast message directly to admin
            emitSocketEvent(checkPointId, "human-message-receive", {
              role: "user",
              content: userMessage,
              checkPointId,
            });

            // Turn off the typing indicator immediately, since the human is handling it
            emitSocketEvent(checkPointId, "bot-typing", { status: false, checkPointId });

            return; // Stop here, do not invoke AI
          }
        } catch (err) {
          console.error("Error checking ticket status in socket:", err);
        }

        await queryProcessingQueue.add("process-query", {
          userMessage,
          checkPointId,
          userId: socket.userId,
        });
      });

      // ─── Admin sends a message to user ──────────────────────────
      socket.on("admin-message", async ({ checkPointId, content }: { checkPointId: string, content: string }) => {
        // Save the human agent's message to MongoDB
        await saveMessageToDb(checkPointId, "human_agent", content);

        // Broadcast to the user as a bot-response but with a human flag
        emitSocketEvent(checkPointId, "bot-response", {
          content,
          checkPointId,
          isHuman: true,
        });
        
        // Also echo it back to the admin room so admin UI can update if they have multiple tabs
        emitSocketEvent(checkPointId, "human-message-receive", {
          role: "assistant",
          content,
          checkPointId,
        });
      });

      // ─── Handle action approval response from frontend ─────────
      socket.on("action-approval-response", async ({ checkPointId, approved, content }: { checkPointId: string, approved: boolean, content?: string }) => {
        console.log(`✅ Client ${socket.id} sent approval response: ${approved} for thread ${checkPointId}`);
        
        // Save the user's approval response to MongoDB as a system message so it looks like a UI event
        await saveMessageToDb(checkPointId, "system", content || (approved ? "✅ Approved" : "❌ Rejected"));

        emitSocketEvent(checkPointId, "bot-typing", { status: true, checkPointId });
        
        try {
          const LLM = getCompiledGraph();
          const config = {
            configurable: {
              thread_id: checkPointId, userId: socket.userId
            }
          };

          const result = await LLM.invoke(
            new Command({ resume: { action: approved ? "approve" : "reject" } }),
            config
          );

          if (isInterrupted(result) && result[INTERRUPT] && result[INTERRUPT].length > 0) {
            const interruptData = (result[INTERRUPT] as any[])[0].value;
            emitSocketEvent(checkPointId, "action-approval-needed", {
              checkPointId,
              payload: interruptData
            });
            return;
          }

          const messages = result.messages;
          const aiMessage = messages[messages.length - 1];

          // Normalize content — LangGraph can return string or array of content blocks
          let content = aiMessage?.content;
          if (Array.isArray(content)) {
            content = content.map((c: any) => typeof c === "string" ? c : c?.text || "").filter(Boolean).join("");
          }

          if (content) {
            await saveMessageToDb(checkPointId, "ai_agent", content);
          }

          emitSocketEvent(checkPointId, "bot-response", {
            checkPointId,
            content,
          });

        } catch (error: any) {
          console.error("Error resuming graph:", error);
          emitSocketEvent(checkPointId, "bot-error", {
            checkPointId,
            error: "Failed to process your response. Please try again."
          });
        } finally {
          emitSocketEvent(checkPointId, "bot-typing", { status: false, checkPointId });
        }
      });

      // ─── End Chat — user wants to start fresh ─────────────────
      socket.on("end-chat", (threadId: string) => {
        console.log(`🔚 Client ${socket.id} ended chat: ${threadId}`);
        socket.leave(threadId);
      });

      socket.on("disconnect", () => {
        console.log(`🔴 Client Disconnected: ${socket.id}`);
      });
    });

    console.log("✅ Socket.IO Initialized");
  }
}