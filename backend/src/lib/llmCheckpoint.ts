import { MongoClient } from "mongodb";
import { MongoDBSaver } from "@langchain/langgraph-checkpoint-mongodb";

export let checkpointer: MongoDBSaver;
export let mongoClient:MongoClient

export async function checkpointInit() {
    const mongoUri = process.env.MONGODB_URI as string;
    const client = new MongoClient(mongoUri);
    
    // Connect to the client
    mongoClient=await client.connect();
    console.log("MongoDB checkpointer connected successfully!");
    
    checkpointer = new MongoDBSaver({ client: client as any });
}