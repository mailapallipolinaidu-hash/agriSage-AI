import { Router } from "express";
import { supabaseAdmin } from "../lib/supabase.js";
import { plotIdParamSchema, type PlotRecord } from "../schemas/plot.js";
import { chatMessageSchema } from "../schemas/chat.js";
import { AppError } from "../middleware/errorHandler.js";
import { aiRateLimiter } from "../middleware/rateLimit.js";
import { generateChatReply } from "../services/gemini.js";
import { buildCopilotSystemInstruction } from "../services/prompts.js";

const router = Router();

router.get("/:plotId/chat", async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const { plotId } = plotIdParamSchema.parse(req.params);

    // Verify ownership
    const { data: plot, error: plotError } = await supabaseAdmin
      .from("plots")
      .select("id")
      .eq("id", plotId)
      .eq("user_id", userId)
      .single();

    if (plotError || !plot) {
      throw new AppError("Farm plot not found.", 404, "PLOT_NOT_FOUND");
    }

    const { data: messages, error } = await supabaseAdmin
      .from("chat_messages")
      .select("id, role, content, created_at")
      .eq("plot_id", plotId)
      .eq("user_id", userId)
      .order("created_at", { ascending: true });

    if (error) {
      throw new AppError("Failed to fetch chat history.", 500, "DB_ERROR");
    }

    res.json({ messages: messages ?? [] });
  } catch (err) {
    next(err);
  }
});

router.post("/:plotId/chat", aiRateLimiter, async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const { plotId } = plotIdParamSchema.parse(req.params);
    const { message } = chatMessageSchema.parse(req.body);

    // Verify ownership and load full plot context
    const { data: plot, error: plotError } = await supabaseAdmin
      .from("plots")
      .select("*")
      .eq("id", plotId)
      .eq("user_id", userId)
      .single();

    if (plotError || !plot) {
      throw new AppError("Farm plot not found.", 404, "PLOT_NOT_FOUND");
    }

    const [advisoriesRes, historyRes] = await Promise.all([
      supabaseAdmin
        .from("advisories")
        .select("advisory_type, title, summary, risk_level, created_at")
        .eq("plot_id", plotId)
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(3),
      supabaseAdmin
        .from("chat_messages")
        .select("role, content")
        .eq("plot_id", plotId)
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(10),
    ]);

    if (advisoriesRes.error || historyRes.error) {
      throw new AppError("Failed to load plot context.", 500, "DB_ERROR");
    }

    const recentMessages = [...(historyRes.data ?? [])].reverse() as Array<{
      role: "user" | "assistant";
      content: string;
    }>;

    const systemInstruction = buildCopilotSystemInstruction(
      plot as PlotRecord,
      advisoriesRes.data ?? [],
    );

    const assistantReply = await generateChatReply({
      systemInstruction,
      history: recentMessages,
      userMessage: message,
    });

    const { data: savedMessages, error: insertError } = await supabaseAdmin
      .from("chat_messages")
      .insert([
        {
          user_id: userId,
          plot_id: plotId,
          role: "user",
          content: message,
        },
        {
          user_id: userId,
          plot_id: plotId,
          role: "assistant",
          content: assistantReply,
        },
      ])
      .select("id, role, content, created_at");

    if (insertError || !savedMessages || savedMessages.length < 2) {
      throw new AppError("Failed to save chat messages.", 500, "DB_INSERT_FAILED");
    }

    res.status(201).json({
      user_message: savedMessages[0],
      assistant_message: savedMessages[1],
    });
  } catch (err) {
    next(err);
  }
});

export default router;
