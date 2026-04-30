import type { HistoryOverview, SessionDetail } from "@emotion-friend/shared-types";
import type { CheckInRequest, CheckInResponse, RespondRequest, RespondResponse } from "@emotion-friend/api-contracts";
import {
  appendSessionResponse,
  getStoredHistory,
  getStoredSession,
  saveInitialSession
} from "@/lib/local/session-store";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {})
    },
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error(`Request failed for ${path}`);
  }

  return response.json() as Promise<T>;
}

export function createCheckIn(payload: CheckInRequest) {
  return request<CheckInResponse>("/api/check-in", {
    method: "POST",
    body: JSON.stringify(payload)
  }).then((response) => {
    saveInitialSession({
      anonymousId: payload.anonymousId,
      contextTag: payload.contextTag,
      message: payload.message,
      frictionLevel: payload.frictionLevel,
      assessment: response.assessment,
      serverSessionId: response.sessionId
    });
    return response;
  });
}

export function respondToSession(sessionId: string, payload: RespondRequest) {
  return request<RespondResponse>(`/api/sessions/${sessionId}/respond`, {
    method: "POST",
    body: JSON.stringify(payload)
  }).then((response) => {
    appendSessionResponse({
      anonymousId: payload.anonymousId,
      sessionId,
      responseType: payload.responseType,
      assessment: response.assessment
    });
    return response;
  });
}

export function getSession(anonymousId: string, sessionId: string) {
  const detail = getStoredSession(anonymousId, sessionId);
  if (!detail) {
    return Promise.reject(new Error(`Session ${sessionId} not found in local storage`));
  }
  return Promise.resolve(detail);
}

export function getHistory(anonymousId: string) {
  return Promise.resolve(getStoredHistory(anonymousId));
}
