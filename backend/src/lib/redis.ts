// import Redis from "ioredis";

// export let connection: Redis;

// export async function connectRedis() {
//   connection = new Redis({
//     host: process.env.REDIS_HOST,
//     port: Number(process.env.REDIS_PORT),
//     maxRetriesPerRequest: null,
//   });

//   await connection.ping();

//   console.log("✅ Redis Connected");
// }
// connection.on("connect", () => {
//   console.log("🔌 Connecting to Redis...");
// });

// connection.on("ready", () => {
//   console.log("✅ Redis connection ready");
// });

// connection.on("error", (err:Error) => {
//   console.error("❌ Redis error:", err.message);
// });

// connection.on("close", () => {
//   console.log("🔴 Redis connection closed");
// });

// connection.on("reconnecting", () => {
//   console.log("🟡 Redis reconnecting...");
// });

export const redisConnectionOptions = {
  host: process.env.REDIS_HOST ,
  port: Number(process.env.REDIS_PORT),
  maxRetriesPerRequest: null,
};