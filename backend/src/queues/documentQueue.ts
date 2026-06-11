import { Queue } from "bullmq";
import { redisConnectionOptions } from "../lib/redis.js"

// 1. Initialize the Queue
export const documentProcessingQueue = new Queue("DocumentProcessing", {
  connection: redisConnectionOptions,
});

