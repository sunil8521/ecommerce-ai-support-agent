import "dotenv/config";
import express from "express";
import type { Express, Request, Response, NextFunction } from "express";
import cookieParser from "cookie-parser";
import ERROR_CLASS from "./error/error.js";
import { ERROR_MIDDLEWARE } from "./middleware/error.js";
import AiRoutes from "./routes/ai.js"
import userRoutes from "./routes/user.js";
import paymentRoutes from "./routes/payment.js";


const app: Express = express();

app.use(express.json());
app.use(express.urlencoded({
  extended: true
}));
app.use(cookieParser());


app.use("/llm", AiRoutes) //all llm routes
app.use("/api", userRoutes)
app.use("/api/payment", paymentRoutes)


app.get("/check", (req: Request, res: Response) => {
  res.json({ message: "Welcome to the Support Agent Backend API!" });
});


// Fallback middleware to handle undefined routes (404 Not Found)
app.use((req: Request, res: Response, next: NextFunction) => {
  next(new ERROR_CLASS(404, `Cannot find ${req.method} ${req.originalUrl} on this server`));
});

// Register global error middleware (must be last)
app.use(ERROR_MIDDLEWARE);

export default app;
