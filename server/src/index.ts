import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { allowedOrigins, env } from "./config/env.js";
import { requireAuth } from "./middleware/auth.js";
import { globalRateLimiter } from "./middleware/rateLimit.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import profileRouter from "./routes/profile.js";
import dashboardRouter from "./routes/dashboard.js";
import plotsRouter from "./routes/plots.js";
import advisoriesRouter from "./routes/advisories.js";
import chatRouter from "./routes/chat.js";

const app = express();

app.set("trust proxy", 1);

app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error(`Origin ${origin} is not permitted by CORS policy.`));
    },
    credentials: true,
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
app.use(express.json({ limit: "1mb" }));
app.use(morgan(env.NODE_ENV === "production" ? "combined" : "dev"));
app.use(globalRateLimiter);

// Public health check
app.get("/api/v1/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "agrisage-ai-server",
    timestamp: new Date().toISOString(),
  });
});

// Protected API routes
app.use("/api/v1/profile", requireAuth, profileRouter);
app.use("/api/v1/dashboard", requireAuth, dashboardRouter);
app.use("/api/v1/plots", requireAuth, plotsRouter);
app.use("/api/v1/plots", requireAuth, chatRouter);
app.use("/api/v1/advisories", requireAuth, advisoriesRouter);

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(env.PORT, () => {
  console.log(`AgriSage AI API running on http://localhost:${env.PORT}/api/v1 (${env.NODE_ENV})`);
});
