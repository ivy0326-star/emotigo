import cors from "cors";
import express from "express";
import {
  checkInRequestSchema,
  historyQuerySchema,
  respondRequestSchema
} from "@emotion-friend/api-contracts";
import { SessionRepository } from "./repositories/session-repository.js";
import { CompanionService } from "./services/companion-service.js";

const app = express();
const port = Number(process.env.API_PORT ?? 4000);

const repository = new SessionRepository();
const service = new CompanionService(repository);

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.post("/api/check-in", async (req, res) => {
  const parsed = checkInRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ code: "INVALID_INPUT", message: "Bad check-in payload", details: parsed.error.flatten() });
  }

  const result = await service.createCheckIn(parsed.data);
  return res.json(result);
});

app.post("/api/sessions/:sessionId/respond", async (req, res) => {
  const parsed = respondRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ code: "INVALID_INPUT", message: "Bad response payload", details: parsed.error.flatten() });
  }

  try {
    const result = await service.respondToSession(req.params.sessionId, parsed.data.anonymousId, parsed.data.responseType);
    return res.json(result);
  } catch (error) {
    return res.status(404).json({ code: "SESSION_ERROR", message: error instanceof Error ? error.message : "Unknown session error" });
  }
});

app.get("/api/sessions/:sessionId", async (req, res) => {
  try {
    const result = await service.getSession(req.params.sessionId);
    return res.json(result);
  } catch (error) {
    return res.status(404).json({ code: "NOT_FOUND", message: error instanceof Error ? error.message : "Session not found" });
  }
});

app.get("/api/history", async (req, res) => {
  const parsed = historyQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    return res.status(400).json({ code: "INVALID_QUERY", message: "Missing anonymousId", details: parsed.error.flatten() });
  }
  const result = await service.getHistory(parsed.data.anonymousId);
  return res.json(result);
});

app.listen(port, () => {
  console.log(`Emotion Friend API listening on ${port}`);
});
