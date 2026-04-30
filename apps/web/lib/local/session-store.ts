"use client";

import type {
  AssessmentResult,
  CompanionMoodState,
  HistoryOverview,
  ResponseType,
  SessionDetail
} from "@emotion-friend/shared-types";
import {
  appendResponseToSession,
  createSessionDetail,
  createSessionSummary
} from "@/lib/server/companion";

interface LocalState {
  sessions: SessionDetail[];
}

const STORAGE_PREFIX = "emotion-friend-state";

function storageKey(anonymousId: string) {
  return `${STORAGE_PREFIX}:${anonymousId}`;
}

function emptyState(): LocalState {
  return { sessions: [] };
}

function readState(anonymousId: string): LocalState {
  if (typeof window === "undefined") {
    return emptyState();
  }

  const raw = window.localStorage.getItem(storageKey(anonymousId));
  if (!raw) {
    return emptyState();
  }

  try {
    return JSON.parse(raw) as LocalState;
  } catch {
    return emptyState();
  }
}

function writeState(anonymousId: string, state: LocalState) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(storageKey(anonymousId), JSON.stringify(state));
}

export function saveInitialSession(params: {
  anonymousId: string;
  contextTag: SessionDetail["session"]["contextTag"];
  message: string;
  frictionLevel: number;
  assessment: AssessmentResult;
  serverSessionId: string;
}) {
  const state = readState(params.anonymousId);
  const created = createSessionDetail({
    anonymousId: params.anonymousId,
    contextTag: params.contextTag,
    message: params.message,
    frictionLevel: params.frictionLevel,
    assessment: params.assessment
  });

  created.session.id = params.serverSessionId;
  created.steps[0].sessionId = params.serverSessionId;
  created.summary.sessionId = params.serverSessionId;

  const nextState: LocalState = {
    sessions: [created, ...state.sessions.filter((item) => item.session.id !== created.session.id)]
  };
  writeState(params.anonymousId, nextState);
  return created;
}

export function appendSessionResponse(params: {
  anonymousId: string;
  sessionId: string;
  responseType: ResponseType;
  assessment: AssessmentResult;
}) {
  const state = readState(params.anonymousId);
  const current = state.sessions.find((item) => item.session.id === params.sessionId);
  if (!current) {
    return null;
  }

  const updated = appendResponseToSession(current, params.responseType, params.assessment);
  const nextState: LocalState = {
    sessions: state.sessions.map((item) =>
      item.session.id === params.sessionId ? updated : item
    )
  };
  writeState(params.anonymousId, nextState);
  return updated;
}

export function getStoredSession(anonymousId: string, sessionId: string): SessionDetail | null {
  const state = readState(anonymousId);
  const detail = state.sessions.find((item) => item.session.id === sessionId);
  if (!detail) {
    return null;
  }

  return {
    ...detail,
    summary: createSessionSummary(detail.session, detail.steps)
  };
}

export function getStoredHistory(anonymousId: string): HistoryOverview {
  const state = readState(anonymousId);
  const sessions = [...state.sessions].sort((a, b) =>
    a.session.updatedAt < b.session.updatedAt ? 1 : -1
  );

  const recent = sessions.slice(0, 8).map((detail) =>
    createSessionSummary(detail.session, detail.steps)
  );

  const moodCounts: Record<CompanionMoodState, number> = {
    calm: 0,
    low: 0,
    stuck: 0,
    warming: 0,
    proud: 0
  };

  sessions.forEach((detail) => {
    moodCounts[detail.session.currentMoodState] += 1;
  });

  const commonResistance = Array.from(
    new Set(
      sessions
        .flatMap((detail) => detail.steps)
        .map((step) => step.resistanceReason)
    )
  ).slice(0, 3);

  return {
    recent,
    moodCounts,
    commonResistance
  };
}
