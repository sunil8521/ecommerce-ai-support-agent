import { Server as HttpServer } from "http";
import { Server, Socket } from "socket.io";

export let io: Server;

export class InitSocketServer {
  constructor(server: HttpServer) {
    io = new Server(server, {
      cors: {
        origin: "*",
      },
    });

    this.initializeEvents();
  }

  private initializeEvents() {
    io.on("connection", (socket: Socket) => {
      console.log(`🟢 Client Connected: ${socket.id}`);

      // Allow the frontend to join a specific room (like an admin channel)
      socket.on("join-room", (roomId: string) => {
        socket.join(roomId);
        console.log(`👤 Client ${socket.id} joined room: ${roomId}`);
      });

      socket.on("disconnect", () => {
        console.log(`🔴 Client Disconnected: ${socket.id}`);
      });
    });

    console.log("✅ Socket.IO Initialized");
  }
}