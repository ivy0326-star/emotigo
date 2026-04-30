import type { CompanionMoodState, ContextTag } from "@emotion-friend/shared-types";

export interface MoodSpotlight {
  mood: CompanionMoodState;
  title: string;
  resistanceTitle: string;
  userLine: string;
  systemRead: string;
  validation: string;
  microAction: string;
  nextMood: CompanionMoodState;
  contextTag: ContextTag;
  frictionLevel: number;
}

export interface FlowStep {
  id: string;
  eyebrow: string;
  title: string;
  detail: string;
  outcome: string;
}

export interface HomeHeroEntryPreset {
  id: string;
  label: string;
  description: string;
  stageMood: CompanionMoodState;
  contextTag: ContextTag;
  frictionLevel: number;
  message: string;
}

export interface UseCaseStory {
  id: string;
  title: string;
  moment: string;
  userLine: string;
  hiddenResistance: string;
  systemRead: string;
  microAction: string;
  likelyShift: string;
  mood: CompanionMoodState;
  contextTag: ContextTag;
  frictionLevel: number;
}

export const contextLabels: Record<ContextTag, string> = {
  study: "Study",
  work: "Work",
  life: "Life",
  other: "Other"
};

export const moodSpotlights: MoodSpotlight[] = [
  {
    mood: "stuck",
    title: "The task feels heavier than your current doorway into it.",
    resistanceTitle: "Start-up friction",
    userLine: "I know this matters, but the thought of opening it makes me want to hide first.",
    systemRead: "This is not a lack of care. The entry point simply feels too heavy for your current state.",
    validation: "EmotiGo translates pressure into something understandable before it asks for movement.",
    microAction: "Open the file and rename the title to the one thing you actually need to solve right now.",
    nextMood: "warming",
    contextTag: "work",
    frictionLevel: 4
  },
  {
    mood: "low",
    title: "You do not need more pressure. You need a softer reboot.",
    resistanceTitle: "Low-energy friction",
    userLine: "I took a break and now coming back feels like pushing a stone uphill.",
    systemRead: "This looks more like low battery than laziness. Restarting from here needs less weight, not more.",
    validation: "The product first protects your energy and only then invites a small return.",
    microAction: "Spend two minutes setting the material in front of you so your body can return before your output does.",
    nextMood: "calm",
    contextTag: "life",
    frictionLevel: 2
  },
  {
    mood: "calm",
    title: "You are close. The first step just needs to stay light.",
    resistanceTitle: "Light-entry start",
    userLine: "I know what to do. I just do not want the first step to feel too big.",
    systemRead: "You do not need another plan. You need a first move that feels almost laughably doable.",
    validation: "EmotiGo keeps the door light so starting does not turn into a test of how disciplined you feel.",
    microAction: "Write down the single question you most want to untangle today.",
    nextMood: "warming",
    contextTag: "study",
    frictionLevel: 1
  },
  {
    mood: "warming",
    title: "Movement has begun. Now the job is to protect the momentum.",
    resistanceTitle: "Keep it warm",
    userLine: "I touched the work, but I am scared the next step will crush that tiny bit of motion.",
    systemRead: "This moment needs protection, not acceleration.",
    validation: "The apple does not throw you toward a finish line. It gives you the next light move.",
    microAction: "Expand the step you just took into two short lines and stay with the task for five more minutes.",
    nextMood: "proud",
    contextTag: "study",
    frictionLevel: 2
  },
  {
    mood: "proud",
    title: "Not hype. A grounded feeling that you brought yourself back.",
    resistanceTitle: "Warm completion",
    userLine: "I did not do a lot, but I really started and moved a little further.",
    systemRead: "The product records return, not productivity theatre.",
    validation: "That is why the summary and history matter. They keep this warmth from disappearing.",
    microAction: "Open the session summary and notice what kind of entrance actually worked for you.",
    nextMood: "proud",
    contextTag: "other",
    frictionLevel: 1
  }
];

export const homeHeroStageStates = moodSpotlights;

export const homeHeroEntryPresets: HomeHeroEntryPreset[] = [
  {
    id: "work-doorway",
    label: "Work",
    description: "For the file you keep avoiding opening.",
    stageMood: "stuck",
    contextTag: "work",
    frictionLevel: 4,
    message: "I know this matters, but the thought of opening it makes me want to hide first."
  },
  {
    id: "life-restart",
    label: "Life",
    description: "For returning after a break or low-energy dip.",
    stageMood: "low",
    contextTag: "life",
    frictionLevel: 2,
    message: "I took a break and now coming back feels like pushing a stone uphill."
  },
  {
    id: "study-light-step",
    label: "Study",
    description: "For when you know the task but want a gentler first move.",
    stageMood: "calm",
    contextTag: "study",
    frictionLevel: 1,
    message: "I know what to do. I just do not want the first step to feel too big."
  },
  {
    id: "other-fuzzy-start",
    label: "Others",
    description: "For a vague stuck moment that does not fit work, life, or study cleanly.",
    stageMood: "calm",
    contextTag: "other",
    frictionLevel: 2,
    message: "I am not fully blocked, but I cannot tell what the first touch-point should be."
  }
];

export const flowSteps: FlowStep[] = [
  {
    id: "check-in",
    eyebrow: "Step 1",
    title: "Name the line that feels stuck",
    detail: "The user starts with one honest sentence, not a perfectly organized task list.",
    outcome: "The system gets a real emotional entry point instead of polished planning language."
  },
  {
    id: "resistance",
    eyebrow: "Step 2",
    title: "Read the friction before pushing action",
    detail: "EmotiGo judges whether the block feels heavy, low-energy, avoidant, or vague.",
    outcome: "The user feels understood before being asked to move."
  },
  {
    id: "micro-action",
    eyebrow: "Step 3",
    title: "Offer only one doable move",
    detail: "The product does not explode the task into ten steps. It picks one move the user can actually touch.",
    outcome: "Starting becomes a reachable handle instead of another wall."
  },
  {
    id: "did-it",
    eyebrow: "Step 4",
    title: "If the user did it, continue with care",
    detail: "A did_it response warms the state and invites one more light continuation.",
    outcome: "The loop rewards motion without turning it into pressure."
  },
  {
    id: "still-hard",
    eyebrow: "Step 5",
    title: "If it is still hard, lower the doorway again",
    detail: "still_hard is not failure. It means the step is still too heavy for this exact moment.",
    outcome: "The product protects the start feeling instead of breaking it."
  },
  {
    id: "summary",
    eyebrow: "Step 6",
    title: "Save the warmth as a usable memory",
    detail: "Session summaries and local history track how the user returns from low or stuck into something continue-able.",
    outcome: "The next session starts from recognition, not from zero."
  }
];

export const useCaseStories: UseCaseStory[] = [
  {
    id: "study-loop",
    title: "You studied for hours and now feel less sure than before.",
    moment: "High-pressure study spiral",
    userLine: "The more I read, the more I feel like I never really understood it.",
    hiddenResistance: "Anxiety and task-weight are stacking together, making the next entry point feel impossible.",
    systemRead: "EmotiGo reads this as a need to reduce cognitive weight before asking for more effort.",
    microAction: "Circle one concept you do not trust yet and write down what feels fuzzy about it.",
    likelyShift: "From stuck toward calm, so you can stay close instead of backing away.",
    mood: "stuck",
    contextTag: "study",
    frictionLevel: 4
  },
  {
    id: "deadline-avoidance",
    title: "The closer the deadline gets, the harder it is to open the file.",
    moment: "Urgency mixed with avoidance",
    userLine: "I know it matters, but opening it makes me panic and I want to dodge it first.",
    hiddenResistance: "The user is avoiding exposure and pressure, not simply dodging responsibility.",
    systemRead: "The product reads this as anxious start-up friction, not laziness.",
    microAction: "Open the file and rewrite the title around the one thing that needs to happen next.",
    likelyShift: "From stuck toward warming, because the user is back in contact with the work.",
    mood: "stuck",
    contextTag: "work",
    frictionLevel: 5
  },
  {
    id: "after-break",
    title: "Rest helped, but restarting still feels weirdly hard.",
    moment: "Re-entry after a break",
    userLine: "I know I should come back, but restarting feels heavier than it should.",
    hiddenResistance: "This is often a low-energy restart problem rather than a discipline problem.",
    systemRead: "The apple treats this as a soft reboot moment and lowers the return threshold.",
    microAction: "Set out the material and spend two quiet minutes returning to the task environment.",
    likelyShift: "From low toward calm, before any serious output is expected.",
    mood: "low",
    contextTag: "life",
    frictionLevel: 2
  },
  {
    id: "fuzzy-start",
    title: "You know the task, but the first touch-point stays blurry.",
    moment: "Vague-entry friction",
    userLine: "I am not confused about the task itself. I just never know what to touch first.",
    hiddenResistance: "A vague doorway makes the work feel much larger than it is.",
    systemRead: "EmotiGo treats this as entry ambiguity, not a personality flaw.",
    microAction: "Describe the task in one sentence, then act on only its outermost layer.",
    likelyShift: "From calm into warming, because the first contact is finally concrete.",
    mood: "calm",
    contextTag: "other",
    frictionLevel: 2
  }
];

export const principles = [
  {
    title: "See the friction before demanding action",
    detail: "EmotiGo reads emotional resistance and psychological weight before it asks for output."
  },
  {
    title: "Lower the doorway instead of pushing harder",
    detail: "The product keeps shrinking the first move until it feels touchable."
  },
  {
    title: "Record return, not productivity theatre",
    detail: "History is about how the user comes back into motion, not how impressive the output looked."
  }
];

export function buildExperienceHref(params: {
  message: string;
  contextTag: ContextTag;
  frictionLevel: number;
}) {
  const query = new URLSearchParams({
    message: params.message,
    context: params.contextTag,
    friction: String(params.frictionLevel)
  });

  return `/experience?${query.toString()}`;
}
