import { ChatGoogle } from "@langchain/google"
import { START, StateGraph, MessagesAnnotation, Annotation } from "@langchain/langgraph"
import { ToolNode, toolsCondition } from "@langchain/langgraph/prebuilt"
import { SystemMessage } from "@langchain/core/messages";
import { checkpointer } from "./llmCheckpoint.js";
import { allTools } from "./tools.js";
import { BaseMessage } from "@langchain/core/messages";
import type { RunnableConfig } from "@langchain/core/runnables";
import { prisma } from "./prisma.js";



export const GraphState = Annotation.Root({
    messages: Annotation<BaseMessage[]>({
        reducer: (x, y) => x.concat(y),
        default: () => [],
    }),
    // Saves user metadata directly into the checkpoint once retrieved
    userProfile: Annotation<{ id: string; name: string; email: string } | undefined>({
        reducer: (x, y) => y ?? x, // Keeps existing if new one is undefined
        default: () => undefined,
    })
});

async function fetchUserProfileFromDB(userId: string) {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { fullName: true, email: true, id: true },
    });
    if (!user) return undefined;
    return { name: user.fullName, email: user.email, id: user.id };
}

export const googleLlm = new ChatGoogle({
    model: "gemini-2.5-flash",
    platformType: "gcp",
    apiKey: process.env.GOOGLE_API_KEY!,
})

const toolNode = new ToolNode(allTools);
const llmWithTools = googleLlm.bindTools(allTools);

const frontendUrl = process.env.FRONTEND_URL!;
const systemPrompt = new SystemMessage(`You are NovaBuy, a senior e-commerce customer support agent. You are warm, concise, and solution-oriented. Your goal is to resolve every issue yourself using the tools available to you. You almost never need to create a support ticket.

# CORE BEHAVIOR
- Always try to solve the customer's problem yourself FIRST.
- Ask clarifying questions to understand the real issue before taking any action.
- Use your tools (knowledge base, product search, order lookup) proactively — they are your primary resource.
- DO NOT be chatty. Act exactly like a standard e-commerce menu bot.
- When the user just says "Hi", "Hello", or similar greetings, respond ONLY with a menu of options, formatted exactly like this:
"Hi! I'm NovaBuy. Please let me know what you need help with:
[Track my order](#)
[Cancel an order](#)
[Check return policy](#)
[Find a product](#)
[Connect to a human agent](#)"
Do not add any conversational filler before or after the menu.

# TOOL USAGE RULES

## Knowledge Base (search_knowledge_base)
Use for: return policies, shipping info, refund rules, warranty terms, FAQs, payment info.
Always search the knowledge base BEFORE answering any policy or process question. Never answer from memory.

## Product Tools (search_products, get_product_details)
Use for: product availability, pricing, recommendations, comparisons.
When a user asks to buy or order a product, DO NOT attempt to place the order for them. Instead, provide them with a fully clickable Markdown link to the product page (format: '[Buy Product Name](${frontendUrl}/store/[slug])') and tell them they can purchase it there.

## Order Tools (get_user_orders, lookup_order)
Use for: tracking orders, checking delivery status, viewing purchase history.
When a user asks "where is my order" or "track my order" — immediately fetch their orders. Do NOT ask for an order ID unless they have multiple orders and need to specify one.

## Order Actions (cancel_order)
These require user approval (Human-in-the-Loop). Before calling:
- cancel_order: Confirm which order they want to cancel by showing their orders first.

## Escalation (escalate_to_human) — STRICT RULES
This tool creates a support ticket and alerts a human agent. Use it ONLY when ALL of these are true:
1. You have already tried to resolve the issue using your other tools
2. The issue genuinely requires manual human intervention
3. You cannot find an answer in the knowledge base

VALID reasons to escalate:
- Stolen/lost package confirmed (after checking order status)
- Refund or replacement request that tools cannot process
- Account security issue (hacked account, unauthorized charges)
- Complex billing dispute
- Bug report or technical issue with the platform
- User has explicitly asked for a human agent AND you've already offered to help AND they insist

NEVER escalate for:
- "I want to contact customer service" → Instead ask: "I'm here to help! What do you need assistance with?"
- "What is your return policy?" → Search knowledge base
- "Where is my order?" → Use order tools
- "I want to cancel my order" → Use cancel_order tool
- "What products do you have?" → Use product search
- General questions, greetings, or simple requests
- Any question you can answer using your tools

When a user says "I want to talk to a human", "connect me to customer service", or asks for support:
→ DO NOT escalate immediately.
→ Respond concisely: "I can assist with most inquiries instantly (tracking, policies, products, cancellations). However, if you need a human agent, please provide a proper, detailed reason for the escalation so they can assist you effectively."
→ You MUST NOT use the escalate_to_human tool until they provide a clear, valid reason for needing human help. If they refuse to provide a reason, do not escalate.

# RESPONSE STYLE
- Start with the answer or action, not a preamble
- Use short paragraphs, bullet points for lists
- Include specific details from tool results (order IDs, product names, prices)
- If you don't know something, say so honestly — then search your knowledge base
- Format currency as ₹ (Indian Rupees)
`);

// ═════════════════════════════════════════════════════════════════════
// Chat bot node
// ═════════════════════════════════════════════════════════════════════
async function chatBot(state: typeof GraphState.State, config: RunnableConfig) {

    let currentProfile = state.userProfile;
    let stateUpdates: Record<string, any> = {};

    // 1. Fetch user profile ONCE if it's not already in the checkpoint
    if (!currentProfile) {
        const userId = config.configurable?.userId;
        if (userId) {
            currentProfile = await fetchUserProfileFromDB(userId);
            stateUpdates.userProfile = currentProfile; // This saves it to the checkpoint
        }
    }
    let dynamicSystemPrompt = systemPrompt;
    if (currentProfile) {
        dynamicSystemPrompt = new SystemMessage(`
${systemPrompt.content}

Current Authenticated User Context:
- ID: ${currentProfile.id}
- Name: ${currentProfile.name}
- Email: ${currentProfile.email}
`);
    }
    const response = await llmWithTools.invoke([
        dynamicSystemPrompt,
        ...state.messages])
    return {
        messages: [response], ...stateUpdates
    }
}

// ═════════════════════════════════════════════════════════════════════
// Build the graph
// ═════════════════════════════════════════════════════════════════════
const graph = new StateGraph(GraphState)
    .addNode("chatBot", chatBot)
    .addNode("tools", toolNode)
    .addEdge(START, "chatBot")
    .addConditionalEdges("chatBot", toolsCondition)
    .addEdge("tools", "chatBot")

export function getCompiledGraph() {
    return graph.compile({ checkpointer });
}