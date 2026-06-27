import { tool } from "@langchain/core/tools"
import { z } from "zod";
import { vectorStoreConnection } from "./vectordb.js";
import { searchProducts, getProductBySlug } from "../services/product.service.js";
import { getOrderById, getOrdersByUserId, cancelOrderById, createOrder } from "../services/order.service.js";
import { createSupportTicket, getActiveTicketByUserId } from "../services/ticket.service.js";
import { interrupt } from "@langchain/langgraph";
import { emitSocketEvent } from "../socket.js";
import type { RunnableConfig } from "@langchain/core/runnables";

// ═════════════════════════════════════════════════════════════════════
// 1. RAG — Search Knowledge Base
// ═════════════════════════════════════════════════════════════════════
export const RAGTool = tool(async ({ query }, config?: RunnableConfig) => {
    const threadId = config?.configurable?.thread_id;
    if (threadId) emitSocketEvent(threadId, "bot-action", { action: "Searching knowledge base...", checkPointId: threadId });
    
    console.log(`[RAGTool] Searching: "${query}"`);

    const results = await vectorStoreConnection.similaritySearch(query, 3);

    if (results.length === 0) {
        return "No relevant documents found in the knowledge base.";
    }

    return results.map(doc => doc.pageContent).join("\n\n---\n\n");
}, {
    name: "search_knowledge_base",
    description: "Use for policies, FAQs, shipping, returns, refunds, warranties, company rules, and support documentation. Never answer these questions from memory.",
    schema: z.object({
        query: z.string().describe("The search query")
    })
});

// ═════════════════════════════════════════════════════════════════════
// 2. Product Search — search catalog by keyword
// ═════════════════════════════════════════════════════════════════════
export const searchProductsTool = tool(async ({ query }, config?: RunnableConfig) => {
    const threadId = config?.configurable?.thread_id;
    if (threadId) emitSocketEvent(threadId, "bot-action", { action: "Fetching products...", checkPointId: threadId });

    console.log(`[ProductSearch] Searching: "${query}"`);

    const products = await searchProducts(query);

    if (products.length === 0) {
        return "No products found. Try different keywords.";
    }

    return products.map(p => {
        const oldPriceStr = p.oldPrice ? ` (was ₹${p.oldPrice})` : "";
        return `• ${p.name} — ₹${p.newPrice}${oldPriceStr} | Stock: ${p.quantity} | Slug: ${p.slug} | ID: ${p.id}`;
    }).join("\n");
}, {
    name: "search_products",
    description: "Use when the user asks about products, prices, stock, availability, product recommendations, or product comparisons.",
    schema: z.object({
        query: z.string().describe("Product name or keyword to search")
    })
});

// ═════════════════════════════════════════════════════════════════════
// 3. Product Details — get full info for a specific product
// ═════════════════════════════════════════════════════════════════════
export const getProductDetailsTool = tool(async ({ slug }, config?: RunnableConfig) => {
    const threadId = config?.configurable?.thread_id;
    if (threadId) emitSocketEvent(threadId, "bot-action", { action: "Fetching products...", checkPointId: threadId });

    console.log(`[ProductDetails] Fetching: "${slug}"`);

    const product = await getProductBySlug(slug);

    if (!product) {
        return "Product not found. The slug may be incorrect.";
    }

    const oldPriceStr = product.oldPrice ? `\n- Original Price: ₹${product.oldPrice}` : "";
    const discount = product.oldPrice
        ? `\n- Discount: ${Math.round(((product.oldPrice - product.newPrice) / product.oldPrice) * 100)}% off`
        : "";

    return `PRODUCT DETAILS:
- Name: ${product.name}
- Price: ₹${product.newPrice}${oldPriceStr}${discount}
- Stock: ${product.quantity > 0 ? `${product.quantity} available` : "Out of stock"}
- Slug: ${product.slug}
- ID: ${product.id}`;
}, {
    name: "get_product_details",
    description: "Use when the user asks about a specific product in detail. Requires the product slug (available from search_products results).",
    schema: z.object({
        slug: z.string().describe("The product slug")
    })
});

// ═════════════════════════════════════════════════════════════════════
// 4. User Orders — get current user's recent orders
// ═════════════════════════════════════════════════════════════════════
export const getUserOrdersTool = tool(async (_input, config?: RunnableConfig) => {
    const userId = config?.configurable?.userId;
    const threadId = config?.configurable?.thread_id;
    if (threadId) emitSocketEvent(threadId, "bot-action", { action: "Fetching orders...", checkPointId: threadId });

    if (!userId) throw new Error("No user ID found in runtime context.");

    console.log(`[UserOrders] Fetching orders for user: ${userId}`);

    const orders = await getOrdersByUserId(userId);

    if (orders.length === 0) {
        return "No orders found for this user.";
    }

    return orders.map(o => {
        const items = o.items.map((item: any) =>
            `    - ${item.product.name} × ${item.quantity} = ₹${item.price}`
        ).join("\n");

        return `Order ${o.id}
  Status: ${o.status}
  Total: ₹${o.totalPrice}
  Date: ${new Date(o.createdAt).toLocaleDateString("en-IN")}
  Items:
${items}`;
    }).join("\n\n");
}, {
    name: "get_user_orders",
    description: "Use when the user asks about their orders, purchase history, or recent purchases. No order ID needed — fetches all orders for the current user.",
    schema: z.object({}) // No inputs needed from LLM, uses config context!
});

// ═════════════════════════════════════════════════════════════════════
// 5. Order Lookup — look up a specific order by ID
// ═════════════════════════════════════════════════════════════════════
export const lookupOrderTool = tool(async ({ orderId }, config?: RunnableConfig) => {
    const threadId = config?.configurable?.thread_id;
    if (threadId) emitSocketEvent(threadId, "bot-action", { action: "Fetching orders...", checkPointId: threadId });

    console.log(`[OrderLookup] Looking up: "${orderId}"`);

    const order = await getOrderById(orderId);

    if (!order) {
        return "Order not found. Check the order ID.";
    }

    const itemsList = order.items.map(item =>
        `  - ${item.product.name} × ${item.quantity} = ₹${item.price}`
    ).join("\n");

    return `Order ID: ${order.id}
Status: ${order.status}
Total: ₹${order.totalPrice}
Date: ${new Date(order.createdAt).toLocaleDateString("en-IN")}
Shipping: ${order.addressLine}, ${order.state}, ${order.country} - ${order.pincode}
Items:
${itemsList}`;
}, {
    name: "lookup_order",
    description: "Use when the user asks about a specific order using an order ID — for tracking, delivery status, or order details.",
    schema: z.object({
        orderId: z.string().describe("The order ID")
    })
});

// ═════════════════════════════════════════════════════════════════════
// 6. Escalate to Human — create support ticket (Requires User Approval)
// ═════════════════════════════════════════════════════════════════════
export const escalateToHumanTool = tool(async ({ reason }, config?: RunnableConfig) => {
    const threadId = config?.configurable?.thread_id;
    const userId = config?.configurable?.userId;
    if (!threadId) throw new Error("No thread ID found in runtime context.");

    console.log(`[Escalate] Thread ${threadId}: "${reason}"`);

    // One ticket per user — check if they already have an active one
    if (userId) {
        const existingTicket = await getActiveTicketByUserId(userId);
        if (existingTicket) {
            return `You already have an active support ticket (ID: ${existingTicket.id}). A human agent will assist you shortly. Please wait in this chat.`;
        }
    }

    // Pause for user approval before creating ticket
    const response = interrupt({
        action: "escalate_to_human",
        reason,
        message: `I'd like to create a support ticket for: "${reason}". A human agent will be assigned to help you. Shall I proceed?`,
    }) as any;

    if (response === true || response?.action === "approve") {
        const ticket = await createSupportTicket({
            threadId,
            reason,
            userId: userId || undefined,
            status: "OPEN",
        });

        emitSocketEvent("admin-room", "new-ticket", {
            id: ticket.id,
            threadId: ticket.threadId,
            reason: ticket.reason,
            status: ticket.status,
            createdAt: ticket.createdAt,
        });

        return `✅ Support ticket created (ID: ${ticket.id}). A human agent will review your case shortly.`;
    }

    return `❌ ACTION CANCELED BY USER. The user explicitly denied permission to create the ticket. You MUST NOT say the ticket was created. Acknowledge that you have aborted the ticket creation as they requested, and ask how else you can help.`;
}, {
    name: "escalate_to_human",
    description: "LAST RESORT ONLY. Use ONLY after you have already tried resolving with other tools AND the issue requires manual human action (stolen package, refund/replacement, account security, billing dispute). NEVER use when user simply asks to 'talk to support' or 'contact customer service' — instead ask them for a proper, detailed reason first. DO NOT CREATE THE TICKET UNTIL THEY PROVIDE A VALID REASON.",
    schema: z.object({
        reason: z.string().describe("A detailed summary of the user's issue and why escalation is needed")
    })
});

// ═════════════════════════════════════════════════════════════════════
// 7. Cancel Order Tool (Requires Human Approval)
// ═════════════════════════════════════════════════════════════════════
export const cancelOrderTool = tool(async ({ orderId }, config?: RunnableConfig) => {
    const userId = config?.configurable?.userId;
    if (!userId) throw new Error("No user ID found in runtime context.");

    console.log(`[CancelOrder] Attempting to cancel order: ${orderId}`);

    // Pause for human approval
    const response = interrupt({
        action: "cancel_order",
        orderId,
        message: `Are you sure you want to cancel order ${orderId}? This cannot be undone.`,
    }) as any;

    if (response === true || response?.action === "approve") {
        await cancelOrderById(orderId);
        return `✅ Order ${orderId} has been successfully cancelled.`;
    }

    return `❌ ACTION CANCELED BY USER. The user explicitly denied permission to cancel the order. You MUST NOT say the order was cancelled. Acknowledge that you have aborted the order cancellation as they requested, and ask how else you can help.`;
}, {
    name: "cancel_order",
    description: "Use when the user explicitly asks to cancel an order. Requires the order ID.",
    schema: z.object({
        orderId: z.string().describe("The ID of the order to cancel"),
    })
});



// All tools
export const allTools = [
    RAGTool,
    searchProductsTool,
    getProductDetailsTool,
    getUserOrdersTool,
    lookupOrderTool,
    escalateToHumanTool,
    cancelOrderTool
];
