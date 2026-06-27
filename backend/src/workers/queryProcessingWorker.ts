import { Job, Worker } from "bullmq";
import { getCompiledGraph } from "../lib/llmInit.js";
import { redisConnectionOptions } from "../lib/redis.js";
import { HumanMessage } from "@langchain/core/messages";
import { isInterrupted, INTERRUPT } from "@langchain/langgraph";
import { emitSocketEvent } from "../socket.js";
import { saveMessageToDb } from "../services/thread.service.js";

export let queryProcessingWorker: Worker;
export async function startQueryProcessingWorker() {

  console.log("👷 Query Processing Worker is starting up and listening for jobs...");

  queryProcessingWorker = new Worker(
    "QueryProcessing",
    async (job: Job) => {
      try {
        const { userMessage, checkPointId, userId, resumeData } = job.data;
        const config = {
          configurable: {
            thread_id: checkPointId, userId: userId
          }
        };

        const LLM = getCompiledGraph();
        
        // Tell the frontend that the bot is thinking (room-scoped)
        emitSocketEvent(checkPointId, "bot-typing", { status: true, checkPointId });
        
        let result = await LLM.invoke(
          { messages: [new HumanMessage(userMessage)] },
          config
        );

        // Check if the graph was interrupted (needs human approval)
        if (isInterrupted(result) && result[INTERRUPT] && result[INTERRUPT].length > 0) {
          const interruptData = (result[INTERRUPT] as any[])[0].value;
          emitSocketEvent(checkPointId, "action-approval-needed", { payload: interruptData, checkPointId });
          return; // Stop here, wait for frontend response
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

        emitSocketEvent(checkPointId, "bot-response", { content, checkPointId });

      } catch (error: any) {

        emitSocketEvent(job.data.checkPointId, "bot-error", { error: "Failed to process your request. Please try again.", checkPointId: job.data.checkPointId });

        throw error;
      } finally {
        emitSocketEvent(job.data.checkPointId, "bot-typing", { status: false, checkPointId: job.data.checkPointId });
      }

    },
    {
      connection: redisConnectionOptions,
      concurrency: 5,
    }
  );

  queryProcessingWorker.on("completed", (job) => {
    console.log(`✅ [QueryWorker] Job ${job.id} has completed!`);
  });

  queryProcessingWorker.on("failed", (job, err) => {
    console.log(`❌ [QueryWorker] Job ${job?.id} has failed with error: ${err.message}`);
  });
}









//  try {
//         const { userMessage, checkPointId, userId, resumeData } = job.data;
//         const config = {
//           configurable: {
//             thread_id: checkPointId, userId: userId
//           }
//         };

//         const LLM = getCompiledGraph();
        
//         // Tell the frontend that the bot is thinking (room-scoped)
//         io.to(checkPointId).emit("bot-typing", { status: true, checkPointId });
        
//         let result;
//         if (resumeData !== undefined) {
//           // Resume from an interrupt
//           result = await LLM.invoke(
//             new Command({ resume: resumeData }),
//             config
//           );
//         } else {
//           // Normal chat invocation
//           result = await LLM.invoke(
//             { messages: [new HumanMessage(userMessage)] },
//             config
//           );
//         }

//         // Check if the graph was interrupted (needs human approval)
//         if (isInterrupted(result) && result[INTERRUPT] && result[INTERRUPT].length > 0) {
//           const interruptData = (result[INTERRUPT] as any[])[0].value;
//           io.to(checkPointId).emit("action-approval-needed", {
//             checkPointId,
//             payload: interruptData
//           });
//           return; // Stop here, wait for frontend response
//         }

//         const messages = result.messages;
//         const aiMessage = messages[messages.length - 1];

//         io.to(checkPointId).emit("bot-response", {
//           checkPointId,
//           content: aiMessage?.content,
//         });
