import type { CompanionMoodState, SessionStep } from "@emotion-friend/shared-types";

export type SceneKey = "work" | "life" | "study" | "other";
export type StateKey = CompanionMoodState;

export interface AppleGuidanceContent {
  appleRead: string;
  appleOffer: string;
}

export interface ExperienceGuidanceContent extends AppleGuidanceContent {
  variant: "default" | "release";
}

export type AppleGuidanceMatrix = Record<SceneKey, Record<StateKey, AppleGuidanceContent>>;

export const appleGuidanceMatrix = {
  work: {
    stuck: {
      appleRead:
        "This looks like task-weight, not refusal. Opening the work feels like stepping into too much at once.",
      appleOffer: "Open the file and name only the one decision this session needs to carry."
    },
    low: {
      appleRead:
        "The work is still there, but your energy is not fully with it yet. Re-entry needs less force and more steadiness.",
      appleOffer: "Set the file in front of you and spend two minutes locating where you would resume."
    },
    calm: {
      appleRead:
        "You are not far from starting. The work simply needs a clean first touch instead of a dramatic push.",
      appleOffer: "Write one plain sentence about what this work block is for before you do anything else."
    },
    warming: {
      appleRead:
        "You have contact with the work now. The job is to protect that contact, not overload it.",
      appleOffer: "Turn the step you just took into one more visible next line and stay with it for five more minutes."
    },
    proud: {
      appleRead:
        "You came back to the work without turning it into a performance. That return matters more than how dramatic it looked.",
      appleOffer: "Leave a one-line note for your next work session so re-entry stays easy."
    }
  },
  life: {
    stuck: {
      appleRead:
        "This does not look like unwillingness. A life task is carrying more emotional weight than its size suggests.",
      appleOffer: "Touch the task from the outside first: open it, sort it, or place what you need where you can see it."
    },
    low: {
      appleRead:
        "Your system seems underpowered, not resistant. A softer restart will work better than pushing for momentum.",
      appleOffer: "Spend three quiet minutes setting up the space or object connected to the task, then stop and notice what shifts."
    },
    calm: {
      appleRead:
        "You can likely do this. It simply helps if the first move stays small and ordinary.",
      appleOffer: "Choose the simplest version of progress and do only that one piece."
    },
    warming: {
      appleRead:
        "You are back in motion. The useful move now is to keep the task warm without making it heavier.",
      appleOffer: "Repeat the same scale of effort once more instead of jumping to the hardest part."
    },
    proud: {
      appleRead:
        "You brought yourself back to something real in daily life. That kind of return deserves to be noticed.",
      appleOffer: "Mark what helped you restart so this kind of task feels less distant next time."
    }
  },
  study: {
    stuck: {
      appleRead:
        "The material may matter to you, but the doorway into it feels too big right now. This is cognitive weight, not a character flaw.",
      appleOffer: "Open the page and write the single question you wish this study block could answer."
    },
    low: {
      appleRead:
        "Your mind seems under-fueled for full effort. Study needs a gentle return before it needs accuracy.",
      appleOffer: "Spend two minutes rereading the last heading or example just to get back into the subject."
    },
    calm: {
      appleRead:
        "You are near the work. The first study move simply needs to stay light enough to touch.",
      appleOffer: "Write one sentence about what you think this section is trying to teach before you dive deeper."
    },
    warming: {
      appleRead:
        "You have already entered the material. Protect that entry by staying with the same scale, not by escalating too fast.",
      appleOffer: "Turn the point you just understood into two short notes in your own words."
    },
    proud: {
      appleRead:
        "You found your way back into the material. That grounded return is worth keeping, even if the session was not dramatic.",
      appleOffer: "Leave a short note about what finally unlocked the study flow for you today."
    }
  },
  other: {
    stuck: {
      appleRead:
        "The block feels real even if the category is fuzzy. When a task has no clean label, the doorway can feel heavier than expected.",
      appleOffer: "Name the task in the simplest possible words and act on only its outer edge."
    },
    low: {
      appleRead:
        "The problem may be less about clarity and more about available energy. A quiet restart may work better than trying to define everything first.",
      appleOffer: "Put one object, tab, or note related to the task in front of you and let that count as the first return."
    },
    calm: {
      appleRead:
        "You do not seem deeply blocked. The first touch-point simply needs to become visible.",
      appleOffer: "Write one line that begins with 'The next visible part is...' and follow that line."
    },
    warming: {
      appleRead:
        "Something has already started to move. The best next step is to keep the shape small and readable.",
      appleOffer: "Do one more action at the same size before you reconsider the whole task."
    },
    proud: {
      appleRead:
        "You found traction inside something undefined. That is useful evidence, not a small thing.",
      appleOffer: "Capture the move that created traction so you can reuse it the next time the task feels vague."
    }
  }
} satisfies AppleGuidanceMatrix;

const releaseGuidanceMatrix: Record<SceneKey, AppleGuidanceContent> = {
  work: {
    appleRead:
      "The work has stayed too charged for several rounds. This is no longer about discipline. It is about recognizing when the doorway is still too costly.",
    appleOffer:
      "Let this work block go for now. Step outside, breathe, and let contact with the wider world count as the wiser move instead of forcing another push."
  },
  life: {
    appleRead:
      "This daily task is still carrying more pressure than your system can kindly absorb right now. That matters.",
    appleOffer:
      "You can stop here for now. Go outside, let your body meet fresh air and space, and treat stepping away as care rather than failure."
  },
  study: {
    appleRead:
      "The material is still too charged to keep pressing. Repeating the same push is not helping the doorway become safer.",
    appleOffer:
      "Let study go for now. Close the page, step outside, and allow distance, trees, sky, or simple air to become the next useful contact."
  },
  other: {
    appleRead:
      "This task remains too activated after several tries. That is a sign to stop forcing meaning out of it right now.",
    appleOffer:
      "Set it down for now and go outside. A little nature, distance, and unstructured space may be the more intelligent move than another attempt."
  }
};

export function getTrailingMoodCount(steps: SessionStep[], mood: StateKey): number {
  let count = 0;

  for (let index = steps.length - 1; index >= 0; index -= 1) {
    if (steps[index]?.assistantState !== mood) {
      break;
    }
    count += 1;
  }

  return count;
}

export function isReleaseGuidanceStep(steps: SessionStep[]): boolean {
  const latestStep = steps.at(-1);

  return (
    latestStep?.stepType === "still_hard" &&
    latestStep.assistantState === "stuck" &&
    getTrailingMoodCount(steps, "stuck") >= 4
  );
}

export function getExperienceGuidance(
  scene: SceneKey,
  state: StateKey,
  steps: SessionStep[]
): ExperienceGuidanceContent {
  if (isReleaseGuidanceStep(steps)) {
    return {
      ...releaseGuidanceMatrix[scene],
      variant: "release"
    };
  }

  return {
    ...getAppleGuidance(scene, state),
    variant: "default"
  };
}

export function getAppleGuidance(scene: SceneKey, state: StateKey): AppleGuidanceContent {
  return appleGuidanceMatrix[scene][state];
}
