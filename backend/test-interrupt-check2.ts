import { StateGraph, Annotation, interrupt, MemorySaver, INTERRUPT } from "@langchain/langgraph";

const StateAnnotation = Annotation.Root({
  status: Annotation<string>(),
});

function myNode(state: any) {
  interrupt({ action: "escalate_to_human", reason: "broken" });
  return { status: "done" };
}

const checkpointer = new MemorySaver();
const graph = new StateGraph(StateAnnotation)
  .addNode("myNode", myNode)
  .addEdge("__start__", "myNode")
  .compile({ checkpointer });

async function run() {
  const config = { configurable: { thread_id: "2" } };
  const res = await graph.invoke({ status: "start" }, config);
  console.log("res[INTERRUPT]:", JSON.stringify(res[INTERRUPT], null, 2));
}
run().catch(console.error);
