export type CompanionMoodState = "calm" | "low" | "stuck" | "warming" | "proud";

export type ContextTag = "study" | "work" | "life" | "other";

export type ResponseType = "did_it" | "still_hard";

export interface Visitor {
  anonymousId: string;
  createdAt: string;
  lastSeenAt: string;
}

export interface SessionStep {
  id: string;
  sessionId: string;
  stepType: "checkin" | ResponseType;
  assistantState: CompanionMoodState;
  resistanceReason: string;
  validationMessage: string;
  microAction: string;
  createdAt: string;
}

export interface Session {
  id: string;
  anonymousId: string;
  contextTag: ContextTag;
  initialMessage: string;
  frictionLevel: number;
  startMoodState: CompanionMoodState;
  currentMoodState: CompanionMoodState;
  status: "active" | "settled";
  createdAt: string;
  updatedAt: string;
}

export interface SessionSummary {
  sessionId: string;
  startMood: CompanionMoodState;
  endMood: CompanionMoodState;
  completedMicroSteps: string[];
  reflectionLine: string;
}

export interface SessionDetail {
  session: Session;
  steps: SessionStep[];
  summary: SessionSummary;
}

export interface AssessmentResult {
  moodState: CompanionMoodState;
  resistanceReason: string;
  validationMessage: string;
  microAction: string;
  visualState: CompanionMoodState;
}

export interface HistoryOverview {
  recent: SessionSummary[];
  moodCounts: Record<CompanionMoodState, number>;
  commonResistance: string[];
}

