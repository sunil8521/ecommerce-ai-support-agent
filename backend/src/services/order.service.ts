import { prisma } from "../lib/prisma.js";

// ─── Get Orders by User ID ──────────────────────────────────────────
export async function getOrdersByUserId(userId: string) {
  return prisma.order.findMany({
    where: { userId },
    include: {
      items: {
        include: {
          product: {
            select: {
              name: true,
              image: true,
              slug: true,
            },
          },
        },
      },
      payments: true,
    },
    orderBy: { createdAt: "desc" },
  });
}

// ─── Get Single Order by ID ─────────────────────────────────────────
export async function getOrderById(orderId: string) {
  return prisma.order.findUnique({
    where: { id: orderId },
    include: {
      user: {
        select: {
          fullName: true,
          email: true,
        },
      },
      items: {
        include: {
          product: {
            select: {
              name: true,
              image: true,
              slug: true,
              newPrice: true,
            },
          },
        },
      },
    },
  });
}

// ─── Cancel Order by ID ─────────────────────────────────────────────
export async function cancelOrderById(orderId: string) {
  return prisma.order.update({
    where: { id: orderId },
    data: { status: "CANCELLED" },
  });
}

// ─── Create a New Order ─────────────────────────────────────────────
export async function createOrder(
  userId: string,
  productId: string,
  quantity: number,
  addressLine: string,
  state: string,
  country: string,
  pincode: string
) {
  return prisma.$transaction(async (tx) => {
    // 1. Fetch product and check stock
    const product = await tx.product.findUnique({ where: { id: productId } });
    if (!product) throw new Error("Product not found.");
    if (product.quantity < quantity) throw new Error("Insufficient stock.");

    const totalPrice = product.newPrice * quantity;

    // 2. Create the order & items
    const order = await tx.order.create({
      data: {
        userId,
        totalPrice,
        addressLine,
        state,
        country,
        pincode,
        items: {
          create: [
            {
              productId,
              quantity,
              price: product.newPrice,
            },
          ],
        },
      },
      include: {
        items: true,
      },
    });

    // 3. Decrement stock
    await tx.product.update({
      where: { id: productId },
      data: { quantity: { decrement: quantity } },
    });

    return order;
  });
}
