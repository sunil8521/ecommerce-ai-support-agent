import { Queue } from "bullmq";
import { redisConnectionOptions } from "../lib/redis.js"

// 1. Initialize the Queue
export const documentLoadQueue = new Queue("DocumentLoadQueue", { connection: redisConnectionOptions })



export const queryProcessingQueue = new Queue("QueryProcessing", {
  connection: redisConnectionOptions,
});