import { StateGraph, Annotation, interrupt, MemorySaver } from "@langchain/langgraph";

const StateAnnotation = Annotation.Root({
  status: Annotation<string>(),
});

function myNode(state: any) {
  console.log("Interrupting...");
  interrupt([{ action: "approve", value: "test" }]);
  return { status: "done" };
}

const checkpointer = new MemorySaver();
const graph = new StateGraph(StateAnnotation)
  .addNode("myNode", myNode)
  .addEdge("__start__", "myNode")
  .compile({ checkpointer });

async function run() {
  const config = { configurable: { thread_id: "1" } };
  const res = await graph.invoke({ status: "start" }, config);
  console.log("Invoke Result keys:", Object.keys(res));
  
  const state = await graph.getState(config);
  console.log("State Next:", state.next);
  console.log("Tasks:", JSON.stringify(state.tasks, null, 2));
}
run().catch(console.error);
