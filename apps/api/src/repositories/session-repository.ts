import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Session, SessionDetail, SessionStep, Visitor } from "@emotion-friend/shared-types";
import { createSessionSummary, createVisitor, nowIso } from "../domain/companion.js";

interface DatabaseShape {
  visitors: Visitor[];
  sessions: Session[];
  steps: SessionStep[];
}

const defaultDb: DatabaseShape = {
  visitors: [],
  sessions: [],
  steps: []
};

export class SessionRepository {
  private readonly dbPath = path.join(process.cwd(), "data", "demo-db.json");

  async ensureVisitor(anonymousId: string): Promise<void> {
    const db = await this.readDb();
    const existing = db.visitors.find((visitor) => visitor.anonymousId === anonymousId);
    if (existing) {
      existing.lastSeenAt = nowIso();
    } else {
      db.visitors.push(createVisitor(anonymousId));
    }
    await this.writeDb(db);
  }

  async createSession(session: Session, firstStep: SessionStep): Promise<void> {
    const db = await this.readDb();
    db.sessions.push(session);
    db.steps.push(firstStep);
    await this.writeDb(db);
  }

  async addStep(updatedSession: Session, step: SessionStep): Promise<void> {
    const db = await this.readDb();
    db.sessions = db.sessions.map((session) => (session.id === updatedSession.id ? updatedSession : session));
    db.steps.push(step);
    await this.writeDb(db);
  }

  async getSessionDetail(sessionId: string): Promise<SessionDetail | null> {
    const db = await this.readDb();
    const session = db.sessions.find((entry) => entry.id === sessionId);
    if (!session) {
      return null;
    }
    const steps = db.steps.filter((step) => step.sessionId === sessionId);
    return {
      session,
      steps,
      summary: createSessionSummary(session, steps)
    };
  }

  async getHistory(anonymousId: string) {
    const db = await this.readDb();
    const sessions = db.sessions
      .filter((session) => session.anonymousId === anonymousId)
      .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));

    const recent = sessions.slice(0, 8).map((session) => {
      const steps = db.steps.filter((step) => step.sessionId === session.id);
      return createSessionSummary(session, steps);
    });

    const moodCounts = {
      calm: 0,
      low: 0,
      stuck: 0,
      warming: 0,
      proud: 0
    } as const;

    const mutableMoodCounts = { ...moodCounts };
    sessions.forEach((session) => {
      mutableMoodCounts[session.currentMoodState] += 1;
    });

    const commonResistance = Array.from(
      new Set(
        db.steps
          .filter((step) => recent.some((summary) => summary.sessionId === step.sessionId))
          .map((step) => step.resistanceReason)
      )
    ).slice(0, 3);

    return {
      recent,
      moodCounts: mutableMoodCounts,
      commonResistance
    };
  }

  private async readDb(): Promise<DatabaseShape> {
    await mkdir(path.dirname(this.dbPath), { recursive: true });
    try {
      const raw = await readFile(this.dbPath, "utf8");
      return JSON.parse(raw) as DatabaseShape;
    } catch {
      await this.writeDb(defaultDb);
      return structuredClone(defaultDb);
    }
  }

  private async writeDb(data: DatabaseShape): Promise<void> {
    await mkdir(path.dirname(this.dbPath), { recursive: true });
    await writeFile(this.dbPath, JSON.stringify(data, null, 2), "utf8");
  }
}

