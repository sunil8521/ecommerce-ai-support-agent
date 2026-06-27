import app from "./app.js";
import { prisma } from "./lib/prisma.js";
import http from "http"
import { InitSocketServer } from "./socket.js";
// import { connectRedis } from "./lib/redis.js"
import { startDocumentLoadWorker } from "./workers/documentLoadWorker.js"

import { startQueryProcessingWorker } from "./workers/queryProcessingWorker.js"

import { InitVectorStore } from "./lib/vectordb.js";
import { checkpointInit } from "./lib/llmCheckpoint.js";

const server = http.createServer(app);


const PORT = process.env.PORT as string;
new InitSocketServer(server)





async function startServer() {
  try {
    // await connectRedis()
    console.log("Connecting to the database...");
    await prisma.$connect();
    console.log("Database connected successfully!");
    await InitVectorStore()
    await checkpointInit();
    await startDocumentLoadWorker() // Start worker LAST, after DB is ready
    await startQueryProcessingWorker()

    server.listen(PORT, () => {
      console.log(`🚀 Server is running on http://localhost:${PORT}`);
    });


  } catch (error) {
    console.error("❌ Failed to connect to the database:", error);
    process.exit(1);
  }
}

startServer();

