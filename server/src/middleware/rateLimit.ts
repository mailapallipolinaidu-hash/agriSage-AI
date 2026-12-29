import rateLimit from "express-rate-limit";
import type { Request } from "express";

export const globalRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "Too many requests. Please try again in a few minutes.",
    code: "RATE_LIMITED",
  },
});

export const aiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: Request) => req.user?.id ?? req.ip ?? "anonymous",
  message: {
    error: "AI advisory rate limit reached (20 requests per 15 minutes). Please wait before retrying.",
    code: "AI_RATE_LIMITED",
  },
});
