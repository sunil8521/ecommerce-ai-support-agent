import { isInterrupted, INTERRUPT } from "@langchain/langgraph";

console.log("INTERRUPT symbol/string:", INTERRUPT);
const state = { status: "start", __interrupt__: [ { value: [{ action: "approve" }] } ] };
console.log("isInterrupted(state):", isInterrupted(state));
