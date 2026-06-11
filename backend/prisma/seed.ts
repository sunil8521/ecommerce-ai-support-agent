import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client.js";

const connectionString = `${process.env.DATABASE_URL}`;

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding expanded dummy database records...");

  // 1. Clean existing records
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  await prisma.user.deleteMany();

  // 2. Create 8 sample products (original 3 + 5 new ones)
  const product1 = await prisma.product.create({
    data: {
      name: "Premium Wireless Headphones",
      slug: "premium-wireless-headphones",
      oldPrice: 129.99,
      newPrice: 99.99,
      quantity: 45,
      image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500",
    },
  });

  const product2 = await prisma.product.create({
    data: {
      name: "Sleek Minimalist Watch",
      slug: "sleek-minimalist-watch",
      oldPrice: 199.99,
      newPrice: 149.50,
      quantity: 20,
      image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500",
    },
  });

  const product3 = await prisma.product.create({
    data: {
      name: "Ergonomic Mechanical Keyboard",
      slug: "ergonomic-mechanical-keyboard",
      oldPrice: null,
      newPrice: 89.99,
      quantity: 15,
      image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500",
    },
  });

  const product4 = await prisma.product.create({
    data: {
      name: "Ultra-Wide Curved Monitor",
      slug: "ultra-wide-curved-monitor",
      oldPrice: 449.99,
      newPrice: 399.99,
      quantity: 10,
      image: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500",
    },
  });

  const product5 = await prisma.product.create({
    data: {
      name: "Smart Fitness Tracker",
      slug: "smart-fitness-tracker",
      oldPrice: 79.99,
      newPrice: 59.99,
      quantity: 100,
      image: "https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=500",
    },
  });

  const product6 = await prisma.product.create({
    data: {
      name: "Noise-Cancelling Earbuds",
      slug: "noise-cancelling-earbuds",
      oldPrice: 149.99,
      newPrice: 119.99,
      quantity: 50,
      image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=500",
    },
  });

  const product7 = await prisma.product.create({
    data: {
      name: "Portable Bluetooth Speaker",
      slug: "portable-bluetooth-speaker",
      oldPrice: 89.99,
      newPrice: 69.99,
      quantity: 60,
      image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500",
    },
  });

  const product8 = await prisma.product.create({
    data: {
      name: "Leather Laptop Sleeve",
      slug: "leather-laptop-sleeve",
      oldPrice: 49.99,
      newPrice: 39.99,
      quantity: 40,
      image: "https://images.unsplash.com/photo-1544816155-12df9643f363?w=500",
    },
  });

  // 3. Create 4 sample users (all with password "123456")
  const user1 = await prisma.user.create({
    data: {
      fullName: "Alex Rivera",
      email: "alex.rivera@example.com",
      password: "123456",
    },
  });

  const user2 = await prisma.user.create({
    data: {
      fullName: "Emma Watson",
      email: "emma.watson@example.com",
      password: "123456",
    },
  });

  const user3 = await prisma.user.create({
    data: {
      fullName: "Liam Neeson",
      email: "liam.neeson@example.com",
      password: "123456",
    },
  });

  const user4 = await prisma.user.create({
    data: {
      fullName: "Sophia Loren",
      email: "sophia.loren@example.com",
      password: "123456",
    },
  });

  // 4. Create orders for the users
  // Order 1: Alex Rivera (Headphones + Watch)
  await prisma.order.create({
    data: {
      userId: user1.id,
      totalPrice: 249.49,
      country: "India",
      state: "Karnataka",
      pincode: "560001",
      addressLine: "Flat 402, Sunshine Heights, Indiranagar",
      items: {
        create: [
          {
            productId: product1.id,
            quantity: 1,
            price: 99.99,
          },
          {
            productId: product2.id,
            quantity: 1,
            price: 149.50,
          },
        ],
      },
    },
  });

  // Order 2: Emma Watson (Curved Monitor + Keyboard)
  await prisma.order.create({
    data: {
      userId: user2.id,
      totalPrice: 489.98,
      country: "United Kingdom",
      state: "England",
      pincode: "EC1A 1BB",
      addressLine: "12 Baker Street",
      items: {
        create: [
          {
            productId: product4.id,
            quantity: 1,
            price: 399.99,
          },
          {
            productId: product3.id,
            quantity: 1,
            price: 89.99,
          },
        ],
      },
    },
  });

  // Order 3: Liam Neeson (Smart Fitness Tracker)
  await prisma.order.create({
    data: {
      userId: user3.id,
      totalPrice: 119.98, // 2 trackers
      country: "Ireland",
      state: "Antrim",
      pincode: "BT1 1AA",
      addressLine: "45 River Road, Ballymena",
      items: {
        create: [
          {
            productId: product5.id,
            quantity: 2,
            price: 59.99,
          },
        ],
      },
    },
  });

  // Order 4: Sophia Loren (Speaker + Earbuds)
  await prisma.order.create({
    data: {
      userId: user4.id,
      totalPrice: 189.98,
      country: "Italy",
      state: "Lazio",
      pincode: "00184",
      addressLine: "Via dei Fori Imperiali, 10",
      items: {
        create: [
          {
            productId: product6.id,
            quantity: 1,
            price: 119.99,
          },
          {
            productId: product7.id,
            quantity: 1,
            price: 69.99,
          },
        ],
      },
    },
  });

  console.log("Database seeded successfully with expanded data!");
  console.log(`- 8 Products`);
  console.log(`- 4 Users (Password for all: 123456)`);
  console.log(`- 4 Orders`);
}

main()
  .catch((e) => {
    console.error("Error during seeding:", e);
    process.exit(1);
  });
