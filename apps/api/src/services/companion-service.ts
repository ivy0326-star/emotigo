import { randomUUID } from "node:crypto";
import type { CompanionMoodState, ContextTag, ResponseType, Session, SessionStep } from "@emotion-friend/shared-types";
import { assessMessage, createSessionSummary, nowIso, respondToSession } from "../domain/companion.js";
import { SessionRepository } from "../repositories/session-repository.js";

export class CompanionService {
  constructor(private readonly repository: SessionRepository) {}

  async createCheckIn(params: {
    anonymousId: string;
    message: string;
    frictionLevel: number;
    contextTag: ContextTag;
    stageMood?: CompanionMoodState;
  }) {
    await this.repository.ensureVisitor(params.anonymousId);

    const assessment = assessMessage(
      params.message,
      params.frictionLevel,
      params.contextTag,
      params.stageMood
    );
    const timestamp = nowIso();

    const session: Session = {
      id: randomUUID(),
      anonymousId: params.anonymousId,
      contextTag: params.contextTag,
      initialMessage: params.message,
      frictionLevel: params.frictionLevel,
      startMoodState: assessment.moodState,
      currentMoodState: assessment.visualState,
      status: "active",
      createdAt: timestamp,
      updatedAt: timestamp
    };

    const step: SessionStep = {
      id: randomUUID(),
      sessionId: session.id,
      stepType: "checkin",
      assistantState: assessment.visualState,
      resistanceReason: assessment.resistanceReason,
      validationMessage: assessment.validationMessage,
      microAction: assessment.microAction,
      createdAt: timestamp
    };

    await this.repository.createSession(session, step);

    return {
      sessionId: session.id,
      assessment
    };
  }

  async respondToSession(sessionId: string, anonymousId: string, responseType: ResponseType) {
    await this.repository.ensureVisitor(anonymousId);

    const detail = await this.repository.getSessionDetail(sessionId);
    if (!detail) {
      throw new Error("Session not found");
    }
    if (detail.session.anonymousId !== anonymousId) {
      throw new Error("Visitor mismatch");
    }

    const assessment = respondToSession(detail, responseType);
    const updatedSession: Session = {
      ...detail.session,
      currentMoodState: assessment.visualState,
      status: responseType === "did_it" && assessment.visualState === "proud" ? "settled" : "active",
      updatedAt: nowIso()
    };

    const step: SessionStep = {
      id: randomUUID(),
      sessionId,
      stepType: responseType,
      assistantState: assessment.visualState,
      resistanceReason: assessment.resistanceReason,
      validationMessage: assessment.validationMessage,
      microAction: assessment.microAction,
      createdAt: nowIso()
    };

    await this.repository.addStep(updatedSession, step);

    return {
      sessionId,
      assessment
    };
  }

  async getSession(sessionId: string) {
    const detail = await this.repository.getSessionDetail(sessionId);
    if (!detail) {
      throw new Error("Session not found");
    }
    return {
      ...detail,
      summary: createSessionSummary(detail.session, detail.steps)
    };
  }

  async getHistory(anonymousId: string) {
    await this.repository.ensureVisitor(anonymousId);
    return this.repository.getHistory(anonymousId);
  }
}
