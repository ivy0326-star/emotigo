import type {
  AssessmentResult,
  CompanionMoodState,
  ContextTag,
  ResponseType,
  Session,
  SessionDetail,
  SessionStep,
  SessionSummary,
  Visitor
} from "@emotion-friend/shared-types";

const lowEnergyKeywords = ["burnout", "drained", "exhausted", "tired"];
const stuckKeywords = ["later", "stuck", "avoid", "hide"];
const anxiousKeywords = ["deadline", "anxious", "worried", "afraid"];

const moodOrder: CompanionMoodState[] = ["stuck", "low", "calm", "warming", "proud"];

const contextMicroActionMap: Record<ContextTag, string> = {
  study: "Only open the material and write the single question you most want to understand today.",
  work: "Open the file and rewrite the title or first line so it names what this block is really for.",
  life: "Do only two minutes of setup so your body can enter the task before your output has to.",
  other: "Describe the task in one plain sentence, then touch only the outer edge of it."
};

const releaseMicroActionMap: Record<ContextTag, string> = {
  study: "Close the material for now and take a ten-minute walk outside. Let your eyes rest on something farther away than the page.",
  work: "Step away from the work surface, breathe outside for ten minutes, and give yourself permission not to force this task right now.",
  life: "Leave the task where it is and go outside for a slow reset. Let fresh air count as the right move for this moment.",
  other: "Put this aside for now and spend a few minutes outside. The next useful move is not always to keep pushing."
};

export function nowIso(): string {
  return new Date().toISOString();
}

export function createVisitor(anonymousId: string): Visitor {
  const now = nowIso();
  return {
    anonymousId,
    createdAt: now,
    lastSeenAt: now
  };
}

export function assessMessage(
  message: string,
  frictionLevel: number,
  contextTag: ContextTag,
  preferredMood?: CompanionMoodState
): AssessmentResult {
  const normalized = message.toLowerCase();

  let moodState: CompanionMoodState = "calm";
  let resistanceReason =
    "You are not avoiding this because you do not care. Your system is protecting you from a doorway that feels heavier than it looks.";
  let validationMessage =
    "You do not need to force a dramatic start. It helps more to make the doorway smaller and more touchable first.";

  if (frictionLevel >= 4 || stuckKeywords.some((word) => normalized.includes(word))) {
    moodState = "stuck";
    resistanceReason =
      "This looks like start-up friction. The task is visible, but the entrance into it still feels too charged.";
    validationMessage =
      "Being stuck here does not mean you are failing. It means the current doorway is still too big for this exact moment.";
  }

  if (frictionLevel <= 2 && lowEnergyKeywords.some((word) => normalized.includes(word))) {
    moodState = "low";
    resistanceReason =
      "This feels more like low energy than refusal. The task may be real, but your available charge is not fully with it yet.";
    validationMessage =
      "A softer reboot will help more than pressure. The goal is to return gently before asking for real output.";
  }

  if (anxiousKeywords.some((word) => normalized.includes(word)) && frictionLevel >= 3) {
    moodState = "stuck";
    resistanceReason =
      "The difficulty may be less about the task itself and more about what starting might expose if you are not fully ready.";
    validationMessage =
      "That fear is understandable. We can touch only the outer edge of the task without forcing the hardest part.";
  }

  if (frictionLevel === 1 && !lowEnergyKeywords.some((word) => normalized.includes(word))) {
    moodState = "calm";
    resistanceReason =
      "You are already near the doorway. The key is not making the first move bigger than it needs to be.";
    validationMessage =
      "You do not need another plan. You need a first step that feels small enough to believe in.";
  }

  const resolvedMood = preferredMood ?? moodState;

  return {
    moodState: resolvedMood,
    resistanceReason,
    validationMessage,
    microAction: contextMicroActionMap[contextTag],
    visualState: resolvedMood
  };
}

export function transitionMood(current: CompanionMoodState, responseType: ResponseType): CompanionMoodState {
  const index = moodOrder.indexOf(current);

  if (responseType === "did_it") {
    return moodOrder[Math.min(index + 1, moodOrder.length - 1)];
  }

  return moodOrder[Math.max(index - 1, 0)];
}

function getNextAction(contextTag: ContextTag, previousAction: string): string {
  const nextMap: Record<ContextTag, string[]> = {
    study: [
      "Write two short notes in your own words about the point you just touched.",
      "Stay with the same section and underline only the sentence that now feels clearer."
    ],
    work: [
      "Turn that first line into a tiny two-step checklist and complete only the easier half.",
      "Do one more visible line of work at the same scale before you reopen the whole task."
    ],
    life: [
      "Extend the same gentle setup for three more minutes instead of trying to finish the whole thing.",
      "Complete only the outermost organizing step so the task feels warmer next time."
    ],
    other: [
      "Do one more action at the same size so the task becomes clearer without getting heavier.",
      "Keep the task in view for five more minutes and only protect the contact you already made."
    ]
  };

  return nextMap[contextTag].find((action) => action !== previousAction) ?? previousAction;
}

function softenAction(action: string, contextTag: ContextTag): string {
  const fallback: Record<ContextTag, string> = {
    study: "Only open the material and let the page stay in front of you for thirty seconds. Nothing more is required yet.",
    work: "Just reopen the file and let it sit in front of you. Do not ask for progress yet.",
    life: "Touch one object related to the task and let that count as the move for now.",
    other: "Rewrite the task in ten simpler words before asking yourself to do anything else."
  };

  return fallback[contextTag] !== action
    ? fallback[contextTag]
    : `If it still feels too heavy, lower it again: ${action}`;
}

function getReleaseMicroAction(contextTag: ContextTag): string {
  return releaseMicroActionMap[contextTag];
}

function shouldTriggerReleaseByDetail(detail: SessionDetail, responseType: ResponseType): boolean {
  return (
    responseType === "still_hard" &&
    detail.session.currentMoodState === "stuck" &&
    getTrailingStuckCount(detail.steps) >= 3
  );
}

function getTrailingStuckCount(steps: SessionStep[]): number {
  let count = 0;

  for (let index = steps.length - 1; index >= 0; index -= 1) {
    if (steps[index]?.assistantState !== "stuck") {
      break;
    }
    count += 1;
  }

  return count;
}

export function respondFromState(params: {
  contextTag: ContextTag;
  currentMoodState: CompanionMoodState;
  lastMicroAction: string;
  responseType: ResponseType;
  trailingStuckCount: number;
}): AssessmentResult {
  const releaseMode =
    params.responseType === "still_hard" &&
    params.currentMoodState === "stuck" &&
    params.trailingStuckCount >= 3;

  const nextState = releaseMode
    ? "stuck"
    : transitionMood(params.currentMoodState, params.responseType);

  if (params.responseType === "did_it") {
    return {
      moodState: nextState,
      resistanceReason:
        "Once you genuinely move, the doorway usually shrinks a little. That change is part of what you just created.",
      validationMessage:
        "Good. There is no need to rush now. The useful move is to stay with the same believable scale.",
      microAction: getNextAction(params.contextTag, params.lastMicroAction),
      visualState: nextState
    };
  }

  if (releaseMode) {
    return {
      moodState: "stuck",
      resistanceReason:
        "This has stayed charged for several rounds in a row. The problem is no longer effort. It is that pushing again would cost too much.",
      validationMessage:
        "You are allowed to stop trying to force this right now. Choosing to step away can be the wiser move.",
      microAction: getReleaseMicroAction(params.contextTag),
      visualState: "stuck"
    };
  }

  return {
    moodState: nextState,
    resistanceReason:
      "If it is still hard, the step was still too heavy for this moment. That is information, not failure.",
    validationMessage:
      "Apple can lower the doorway again. Protecting the start feeling matters more than pushing through it.",
    microAction: softenAction(params.lastMicroAction, params.contextTag),
    visualState: nextState
  };
}

export function respondToSession(detail: SessionDetail, responseType: ResponseType): AssessmentResult {
  const lastStep = detail.steps[detail.steps.length - 1];
  const releaseMode = shouldTriggerReleaseByDetail(detail, responseType);
  const nextState = releaseMode
    ? "stuck"
    : transitionMood(detail.session.currentMoodState, responseType);

  if (responseType === "did_it") {
    return {
      moodState: nextState,
      resistanceReason:
        "Once you genuinely move, the doorway usually shrinks a little. That change is part of what you just created.",
      validationMessage:
        "Good. There is no need to rush now. The useful move is to stay with the same believable scale.",
      microAction: getNextAction(detail.session.contextTag, lastStep.microAction),
      visualState: nextState
    };
  }

  if (releaseMode) {
    return {
      moodState: "stuck",
      resistanceReason:
        "This has stayed charged for several rounds in a row. The problem is no longer effort. It is that pushing again would cost too much.",
      validationMessage:
        "You are allowed to stop trying to force this right now. Choosing to step away can be the wiser move.",
      microAction: getReleaseMicroAction(detail.session.contextTag),
      visualState: "stuck"
    };
  }

  return {
    moodState: nextState,
    resistanceReason:
      "If it is still hard, the step was still too heavy for this moment. That is information, not failure.",
    validationMessage:
      "Apple can lower the doorway again. Protecting the start feeling matters more than pushing through it.",
    microAction: softenAction(lastStep.microAction, detail.session.contextTag),
    visualState: nextState
  };
}

export function createSessionDetail(params: {
  anonymousId: string;
  contextTag: ContextTag;
  message: string;
  frictionLevel: number;
  assessment: AssessmentResult;
}): SessionDetail {
  const timestamp = nowIso();
  const sessionId = crypto.randomUUID();
  const session: Session = {
    id: sessionId,
    anonymousId: params.anonymousId,
    contextTag: params.contextTag,
    initialMessage: params.message,
    frictionLevel: params.frictionLevel,
    startMoodState: params.assessment.moodState,
    currentMoodState: params.assessment.visualState,
    status: "active",
    createdAt: timestamp,
    updatedAt: timestamp
  };

  const firstStep: SessionStep = {
    id: crypto.randomUUID(),
    sessionId,
    stepType: "checkin",
    assistantState: params.assessment.visualState,
    resistanceReason: params.assessment.resistanceReason,
    validationMessage: params.assessment.validationMessage,
    microAction: params.assessment.microAction,
    createdAt: timestamp
  };

  return {
    session,
    steps: [firstStep],
    summary: createSessionSummary(session, [firstStep])
  };
}

export function appendResponseToSession(
  detail: SessionDetail,
  responseType: ResponseType,
  assessment: AssessmentResult
): SessionDetail {
  const step: SessionStep = {
    id: crypto.randomUUID(),
    sessionId: detail.session.id,
    stepType: responseType,
    assistantState: assessment.visualState,
    resistanceReason: assessment.resistanceReason,
    validationMessage: assessment.validationMessage,
    microAction: assessment.microAction,
    createdAt: nowIso()
  };

  const updatedSession: Session = {
    ...detail.session,
    currentMoodState: assessment.visualState,
    status: responseType === "did_it" && assessment.visualState === "proud" ? "settled" : "active",
    updatedAt: nowIso()
  };

  const steps = [...detail.steps, step];

  return {
    session: updatedSession,
    steps,
    summary: createSessionSummary(updatedSession, steps)
  };
}

export function createSessionSummary(session: Session, steps: SessionStep[]): SessionSummary {
  const completedMicroSteps = steps
    .filter((step) => step.stepType === "did_it")
    .map((step) => step.microAction);

  const reflectionLine =
    completedMicroSteps.length > 0
      ? "You did not return by forcing yourself. You returned by lowering the doorway until your system could follow."
      : "Naming the stuck point out loud is already a form of beginning.";

  return {
    sessionId: session.id,
    startMood: session.startMoodState,
    endMood: session.currentMoodState,
    completedMicroSteps,
    reflectionLine
  };
}
