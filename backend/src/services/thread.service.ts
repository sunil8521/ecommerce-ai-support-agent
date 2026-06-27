import { mongoClient } from "../lib/llmCheckpoint.js";

// Fetch thread messages from MongoDB collection
export async function getThreadMessages(threadId: string) {
  try {
    const db = mongoClient.db();
    const messages = await db.collection("messages").find({ threadId }).sort({ createdAt: 1 }).toArray();

    return messages.map(msg => ({
      role: msg.sender === "user" ? "user" : (msg.sender === "system" ? "system" : "assistant"),
      content: msg.content,
      isHuman: msg.sender === "human_agent"
    }));
  } catch (err) {
    console.error("[ThreadService] Error fetching messages:", err);
    throw err;
  }
}

// Save a new message to MongoDB collection
export async function saveMessageToDb(threadId: string, sender: "user" | "ai_agent" | "human_agent" | "system", content: string) {
  try {
    const db = mongoClient.db();
    await db.collection("messages").insertOne({
      threadId,
      sender,
      content,
      createdAt: new Date()
    });
  } catch (err) {
    console.error("[ThreadService] Error saving message:", err);
  }
}
