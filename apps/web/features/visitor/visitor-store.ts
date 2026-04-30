const VISITOR_KEY = "emotion-friend-visitor-id";

export function ensureVisitorId(): string {
  if (typeof window === "undefined") {
    return "server-preview";
  }

  const existing = window.localStorage.getItem(VISITOR_KEY);
  if (existing) {
    return existing;
  }

  const generated = crypto.randomUUID();
  window.localStorage.setItem(VISITOR_KEY, generated);
  return generated;
}

