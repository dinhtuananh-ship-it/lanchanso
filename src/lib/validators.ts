import { z } from "zod";

export const ticketSchema = z.object({
  category: z.string().min(2).max(60),
  title: z.string().min(5).max(160),
  content: z.string().min(10).max(5000),
  suspectUrl: z.string().max(500).optional().default(""),
  urgency: z.enum(["LOW", "MEDIUM", "HIGH"]).default("LOW"),
});

export const topicSchema = z.object({
  title: z.string().min(3).max(120),
  description: z.string().min(5).max(500),
  badgeName: z.string().min(2).max(100),
  published: z.boolean().default(false),
  sortOrder: z.number().int().default(0),
});

export const scenarioSchema = z.object({
  topicId: z.string().min(1), slug: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(3).max(160), platform: z.string().min(2).max(100),
  senderName: z.string().min(2).max(100), context: z.string().min(10).max(5000),
  question: z.string().min(5).max(500), explanation: z.string().min(10).max(3000),
  redFlags: z.array(z.string().min(3)).min(1), lesson: z.string().min(3).max(1000),
  xp: z.number().int().min(0).max(100), published: z.boolean().default(false),
  options: z.array(z.object({ label: z.string().min(1).max(5), text: z.string().trim().min(1, "Vui lòng nhập nội dung đáp án"), correct: z.boolean(), feedback: z.string().trim().min(1, "Vui lòng nhập phản hồi cho đáp án").optional().default("Đáp án chưa chính xác. Hãy đọc giải thích và thử lại."), consequence: z.string().optional() })).min(2).refine((a) => a.filter((o) => o.correct).length === 1, "Cần chọn đúng một đáp án đúng"),
});
