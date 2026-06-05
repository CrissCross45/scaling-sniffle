/* =============================================================================
 * data.js — Content library for the Metacognition daily trainer.
 *
 * Everything here is plain data so the rest of the app stays dumb and the
 * content is easy to extend. Each exercise belongs to a theme and is a small
 * sequence of reflective prompts. The day's exercise is chosen deterministically
 * from the date, so the whole library cycles and you get variety without
 * repeats from one day to the next.
 *
 * The structure of a daily 10-minute session mirrors the self-regulated
 * learning cycle that the metacognition literature keeps returning to:
 *   Arrive  -> a metacognitive pause (notice your own thinking)
 *   Intend  -> planning + implementation intention
 *   Train   -> the rotating skill exercise of the day
 *   Reflect -> monitoring / evaluating a recent experience
 *   Seal    -> evaluate the session and commit
 * ========================================================================== */

/* The five outcome themes the trainer is built to strengthen, plus a "core"
 * bucket for the foundational metacognition skills everything else rests on. */
const THEMES = {
  core:          { label: "Metacognition",  color: "#6c8cff", blurb: "Thinking about your thinking" },
  motivation:    { label: "Motivation",     color: "#ff9f43", blurb: "Connecting action to what matters" },
  determination: { label: "Determination",  color: "#ee5253", blurb: "Staying with hard things" },
  intention:     { label: "Intention",      color: "#10ac84", blurb: "Choosing where your mind goes" },
  communication: { label: "Communication",  color: "#54a0ff", blurb: "Thinking with and for others" },
  courage:       { label: "Courage",        color: "#feca57", blurb: "Acting through discomfort" },
};

/* A prompt is one input the user fills in.
 *   key         stable id used when saving the answer
 *   label       the question shown above the field
 *   placeholder hint text inside the field
 *   type        "text" (multiline) | "line" (single line) | "scale" (1-5)
 *   optional    if true, the field can be left blank
 */
const EXERCISES = [
  /* ---- CORE METACOGNITION -------------------------------------------- */
  {
    id: "assumption-audit",
    theme: "core",
    title: "Assumption Audit",
    intro: "Pick one belief that is shaping how you feel right now, then weigh it against reality instead of taking it as fact.",
    prompts: [
      { key: "belief", label: "What is one assumption you're making today?", placeholder: "e.g. \"They didn't reply because they're annoyed with me.\"" },
      { key: "for", label: "What real evidence supports it?", placeholder: "Only what you could show someone else." },
      { key: "against", label: "What real evidence works against it?", placeholder: "Look honestly for the other side." },
      { key: "revised", label: "Rewrite the belief so it fits the evidence.", placeholder: "A more accurate, more useful version." },
    ],
  },
  {
    id: "three-perspectives",
    theme: "core",
    title: "Three Perspectives",
    intro: "Take a current challenge and rotate it through three lenses. Distance is a metacognitive skill you can practise.",
    prompts: [
      { key: "situation", label: "Name the challenge in one line.", placeholder: "What's on your mind?", type: "line" },
      { key: "mine", label: "How does it look from inside your own head?", placeholder: "Your raw view." },
      { key: "theirs", label: "How would the other person involved describe it?", placeholder: "Argue their side fairly." },
      { key: "neutral", label: "What would a calm, neutral observer notice?", placeholder: "Someone with no stake in it." },
    ],
  },
  {
    id: "thought-labeling",
    theme: "core",
    title: "Name the Pattern",
    intro: "You can't manage a thought you can't see. Catch a recurring one and label what kind of thinking it is.",
    prompts: [
      { key: "thought", label: "What thought keeps returning lately?", placeholder: "The loop you notice." },
      { key: "label", label: "What kind of thinking is it?", placeholder: "e.g. predicting the future, mind-reading, all-or-nothing, replaying the past" },
      { key: "helping", label: "Is this thought helping you act well, or not? Why?", placeholder: "Be specific about the effect it has." },
    ],
  },
  {
    id: "strategy-review",
    theme: "core",
    title: "Strategy Review",
    intro: "Evaluating your own methods is the engine of self-regulated learning. Look back at how you handled something recent.",
    prompts: [
      { key: "task", label: "Recall a recent task or decision.", placeholder: "Something from the last day or two.", type: "line" },
      { key: "strategy", label: "What approach did you actually use?", placeholder: "How you went about it, step by step." },
      { key: "worked", label: "What worked, and what didn't?", placeholder: "Judge the method, not yourself." },
      { key: "next", label: "What will you do differently next time?", placeholder: "One concrete adjustment." },
    ],
  },

  /* ---- MOTIVATION ----------------------------------------------------- */
  {
    id: "why-ladder",
    theme: "motivation",
    title: "The Why Ladder",
    intro: "Motivation gets stronger the closer a task sits to something you deeply value. Climb from the task down to the reason.",
    prompts: [
      { key: "goal", label: "Name something you want to get done.", placeholder: "A goal or task.", type: "line" },
      { key: "why1", label: "Why does that matter to you?", placeholder: "First answer." },
      { key: "why2", label: "And why does THAT matter?", placeholder: "Go one level deeper." },
      { key: "core", label: "What core value is at the bottom of the ladder?", placeholder: "e.g. freedom, mastery, family, contribution", type: "line" },
    ],
  },
  {
    id: "energy-map",
    theme: "motivation",
    title: "Energy Map",
    intro: "Notice what actually fuels and drains you, then design today to favour the fuel.",
    prompts: [
      { key: "fuel", label: "What gave you energy recently?", placeholder: "Activities, people, moments." },
      { key: "drain", label: "What drained it?", placeholder: "Be honest, even if it's a duty." },
      { key: "design", label: "How can you give today more fuel and less drain?", placeholder: "One change you can make." },
    ],
  },
  {
    id: "future-self",
    theme: "motivation",
    title: "Future Self",
    intro: "Picturing a vivid future self makes today's effort feel worth it. Make it concrete enough to almost see.",
    prompts: [
      { key: "vision", label: "Describe who you are one year from now if you keep showing up.", placeholder: "Present tense, specific details." },
      { key: "feel", label: "How does that version of you feel day to day?", placeholder: "Name the feeling." },
      { key: "today", label: "What would they thank you for doing today?", placeholder: "One action.", type: "line" },
    ],
  },

  /* ---- DETERMINATION -------------------------------------------------- */
  {
    id: "woop",
    theme: "determination",
    title: "WOOP",
    intro: "Wish, Outcome, Obstacle, Plan — a research-backed sequence (mental contrasting) that turns a wish into follow-through.",
    prompts: [
      { key: "wish", label: "Wish — what do you want to achieve soon?", placeholder: "Challenging but possible.", type: "line" },
      { key: "outcome", label: "Outcome — the best result of achieving it?", placeholder: "Picture it fully." },
      { key: "obstacle", label: "Obstacle — what inside you gets in the way?", placeholder: "A habit, fear, or impulse — not an excuse." },
      { key: "plan", label: "Plan — \"If [obstacle] happens, then I will [action].\"", placeholder: "If I feel the urge to quit, then I will..." },
    ],
  },
  {
    id: "smallest-step",
    theme: "determination",
    title: "Smallest Next Step",
    intro: "When something feels stuck, the problem is usually the size of the step. Shrink it until it's almost too easy.",
    prompts: [
      { key: "stuck", label: "What goal feels stuck right now?", placeholder: "The thing you keep avoiding.", type: "line" },
      { key: "step", label: "What's the smallest possible next action?", placeholder: "Two minutes or less.", type: "line" },
      { key: "when", label: "When exactly will you do it today?", placeholder: "A real time, not \"later\".", type: "line" },
    ],
  },
  {
    id: "setback-reframe",
    theme: "determination",
    title: "Setback as Data",
    intro: "Determination isn't never falling — it's how fast you convert a fall into information.",
    prompts: [
      { key: "setback", label: "Recall a recent setback.", placeholder: "What didn't go your way?", type: "line" },
      { key: "story", label: "What story did you first tell yourself about it?", placeholder: "The automatic interpretation." },
      { key: "data", label: "If it were pure data, what does it tell you?", placeholder: "What to keep, change, or learn." },
    ],
  },

  /* ---- INTENTION ------------------------------------------------------ */
  {
    id: "if-then",
    theme: "intention",
    title: "Implementation Intention",
    intro: "Deciding in advance \"if X, then Y\" hands the action to your situation instead of your willpower.",
    prompts: [
      { key: "trigger", label: "Name a moment that will happen today.", placeholder: "e.g. \"When I sit down after lunch...\"", type: "line" },
      { key: "action", label: "...then I will do what?", placeholder: "The specific action you commit to.", type: "line" },
      { key: "guard", label: "What will you do if you're tempted to skip it?", placeholder: "Your backup move." },
    ],
  },
  {
    id: "single-priority",
    theme: "intention",
    title: "The One Thing",
    intro: "A day with one clear priority beats a day with ten. Choose the thing that makes the rest matter less.",
    prompts: [
      { key: "win", label: "If only one thing happens today, what makes it a win?", placeholder: "The single priority.", type: "line" },
      { key: "why", label: "Why this, over everything else?", placeholder: "What makes it the lever." },
      { key: "protect", label: "What will you protect it from?", placeholder: "The distraction most likely to steal it.", type: "line" },
    ],
  },
  {
    id: "attention-budget",
    theme: "intention",
    title: "Attention Budget",
    intro: "Attention is the currency of a mind. Decide where you'll spend it before the day spends it for you.",
    prompts: [
      { key: "invest", label: "Where do you want your attention today?", placeholder: "Two or three things, no more." },
      { key: "ignore", label: "What will you deliberately ignore?", placeholder: "Name it so you can recognise it." },
      { key: "signal", label: "How will you notice when your attention has drifted?", placeholder: "Your early-warning sign." },
    ],
  },

  /* ---- COMMUNICATION -------------------------------------------------- */
  {
    id: "steelman",
    theme: "communication",
    title: "Steelman",
    intro: "Before you argue against a view, build its strongest version. It sharpens your thinking and earns trust.",
    prompts: [
      { key: "view", label: "Name a view you disagree with.", placeholder: "Something you've pushed back on.", type: "line" },
      { key: "strong", label: "State its strongest, most reasonable form.", placeholder: "So well its holder would say \"yes, exactly\"." },
      { key: "grain", label: "What grain of truth in it will you acknowledge next time?", placeholder: "One honest concession." },
    ],
  },
  {
    id: "listening-intention",
    theme: "communication",
    title: "Listen on Purpose",
    intro: "Plan one conversation around the other person's mind rather than your own lines.",
    prompts: [
      { key: "who", label: "Who will you talk with today?", placeholder: "A specific person.", type: "line" },
      { key: "goal", label: "What does THEY want out of the exchange?", placeholder: "Guess their goal generously." },
      { key: "question", label: "What's one question you'll ask to understand them better?", placeholder: "Open, curious, not leading." },
    ],
  },
  {
    id: "compression",
    theme: "communication",
    title: "One Clear Sentence",
    intro: "If you can compress an idea cleanly, you understand it. If you can't, you've found the fog.",
    prompts: [
      { key: "idea", label: "Pick something you need to explain to someone.", placeholder: "An idea, request, or update.", type: "line" },
      { key: "sentence", label: "Say it in a single clear sentence.", placeholder: "No jargon, no hedging.", type: "line" },
      { key: "fog", label: "What part was hardest to compress, and why?", placeholder: "That's where your thinking is still fuzzy." },
    ],
  },

  /* ---- COURAGE -------------------------------------------------------- */
  {
    id: "fear-setting",
    theme: "courage",
    title: "Fear-Setting",
    intro: "Define the fear precisely and it shrinks. Vague dread is heavier than a named, planned-for risk.",
    prompts: [
      { key: "action", label: "What are you afraid to do?", placeholder: "The thing you keep postponing.", type: "line" },
      { key: "worst", label: "Worst case — what could actually go wrong?", placeholder: "Be concrete." },
      { key: "prevent", label: "How could you prevent or repair each of those?", placeholder: "You usually can." },
      { key: "cost", label: "What's the cost of NOT acting, in 6 months?", placeholder: "Inaction has a price too." },
    ],
  },
  {
    id: "brave-micro-act",
    theme: "courage",
    title: "Brave Micro-Act",
    intro: "Courage is a muscle trained in small reps. Pick one slightly uncomfortable act for today.",
    prompts: [
      { key: "act", label: "What's one small brave thing you could do today?", placeholder: "Send the message, ask the question, say the truth.", type: "line" },
      { key: "fear", label: "What makes it uncomfortable?", placeholder: "Name the discomfort." },
      { key: "commit", label: "When and how will you do it anyway?", placeholder: "A real commitment.", type: "line" },
    ],
  },
  {
    id: "values-stand",
    theme: "courage",
    title: "What Would They Do",
    intro: "Decisions get clearer when you ask them from the person you're becoming, not the one who's afraid.",
    prompts: [
      { key: "situation", label: "Where are you holding back right now?", placeholder: "A situation you're avoiding.", type: "line" },
      { key: "person", label: "Picture the person you want to be. What do they value here?", placeholder: "Name the value at stake." },
      { key: "move", label: "What would that person do next?", placeholder: "Their move, however small." },
    ],
  },
];

/* The fixed phases of every session. The exercise phase ("train") pulls one
 * exercise from the library; the others are constant scaffolding. Durations are
 * suggestions the timer counts down — the user can move on early or linger. */
const SESSION_PHASES = [
  {
    id: "arrive",
    name: "Arrive",
    seconds: 60,
    heading: "Take a metacognitive pause",
    intro: "Three slow breaths. Then turn your attention onto your own mind, like stepping back to watch it from the doorway.",
    prompts: [
      { key: "noticing", label: "What's actually going through your mind right now?", placeholder: "Name the thoughts and the mood, without judging them.", optional: true },
    ],
  },
  {
    id: "intend",
    name: "Intend",
    seconds: 120,
    heading: "Set today's intention",
    intro: "Plan the day before it plans you. Pick a focus and turn it into a concrete commitment.",
    prompts: [
      { key: "intention", label: "What's your intention for today?", placeholder: "A short, clear aim.", type: "line" },
      { key: "if_then", label: "Turn it into \"When ___ happens, I will ___.\"", placeholder: "When I open my laptop, I will start with the hardest task." },
    ],
  },
  /* train phase is injected at runtime from the chosen exercise */
  {
    id: "reflect",
    name: "Reflect",
    seconds: 120,
    heading: "Monitor and evaluate",
    intro: "Look back to learn forward. Reflection is where experience turns into skill.",
    prompts: [
      { key: "went_well", label: "Since your last session, what went well in how you thought or acted?", placeholder: "Catch yourself doing something right." },
      { key: "adjust", label: "What's one thing you'd adjust?", placeholder: "A small course correction." },
    ],
  },
  {
    id: "seal",
    name: "Seal",
    seconds: 60,
    heading: "Close the loop",
    intro: "Lock in what you've decided and rate where you stand. The numbers build a picture over time.",
    prompts: [
      { key: "takeaway", label: "One sentence to carry into the day.", placeholder: "Your takeaway.", type: "line" },
      { key: "clarity", label: "How clear does your mind feel right now?", type: "scale" },
      { key: "courage", label: "How ready do you feel to act on what matters?", type: "scale" },
    ],
  },
];

/* Choose the day's exercise deterministically so it cycles through the whole
 * library and is stable for a given date (everyone gets the same one on a day,
 * and re-opening the app doesn't reshuffle it). */
function exerciseForDate(date) {
  const epochDay = Math.floor(date.getTime() / 86400000);
  return EXERCISES[((epochDay % EXERCISES.length) + EXERCISES.length) % EXERCISES.length];
}

/* ----------------------------------------------------------------------------
 * The fun layer: levels, milestones, and playful copy. None of this changes the
 * substance of the practice — it's just there to make showing up feel good.
 * ------------------------------------------------------------------------- */

/* "Mind levels" you climb as total sessions add up. Each needs `step` more
 * sessions than the last band; titles nod to growing self-direction. */
const LEVELS = [
  { title: "Curious Mind",        emoji: "🌱" },
  { title: "The Noticer",         emoji: "👀" },
  { title: "The Reflector",       emoji: "🪞" },
  { title: "The Questioner",      emoji: "❓" },
  { title: "The Strategist",      emoji: "♟️" },
  { title: "The Self-Director",   emoji: "🧭" },
  { title: "Metacognitive Adept", emoji: "✨" },
  { title: "Mind Architect",      emoji: "🏛️" },
];

/* Sessions needed to reach each level: 0, 3, 7, 12, 20, 30, 45, 65. */
const LEVEL_THRESHOLDS = [0, 3, 7, 12, 20, 30, 45, 65];

/* Given a total completed-session count, return where you stand and how close
 * the next level is — used to draw the progress bar on the home screen. */
function levelFor(count) {
  let idx = 0;
  for (let i = 0; i < LEVEL_THRESHOLDS.length; i++) {
    if (count >= LEVEL_THRESHOLDS[i]) idx = i;
  }
  const cur = LEVEL_THRESHOLDS[idx];
  const isMax = idx === LEVELS.length - 1;
  const next = isMax ? cur : LEVEL_THRESHOLDS[idx + 1];
  const intoBand = count - cur;
  const bandSize = isMax ? 1 : next - cur;
  return {
    index: idx,
    title: LEVELS[idx].title,
    emoji: LEVELS[idx].emoji,
    isMax,
    toNext: isMax ? 0 : next - count,
    nextTitle: isMax ? null : LEVELS[idx + 1].title,
    pct: isMax ? 100 : Math.round((intoBand / bandSize) * 100),
  };
}

/* Streak milestones worth a little fanfare. */
const MILESTONES = [
  { days: 3,   emoji: "🔥", name: "Three in a row" },
  { days: 7,   emoji: "⭐", name: "A full week" },
  { days: 14,  emoji: "💪", name: "Two weeks strong" },
  { days: 21,  emoji: "🌀", name: "21 days — habit forming" },
  { days: 30,  emoji: "🏆", name: "A whole month" },
  { days: 50,  emoji: "💎", name: "Fifty days" },
  { days: 100, emoji: "👑", name: "Century" },
];

/* Highest milestone reached at a given streak length (or null). */
function milestoneFor(streak) {
  let hit = null;
  for (const m of MILESTONES) if (streak >= m.days) hit = m;
  return hit;
}

/* Playful, rotating lines for the completion screen. */
const CELEBRATIONS = [
  "Nice. Future-you just got a little sharper.",
  "Loop closed. Your mind says thanks.",
  "That's a rep. Strength is built in reps.",
  "Ten minutes well spent on the one tool you use for everything.",
  "You showed up. That's the whole secret.",
  "One clearer thought at a time — that's how it works.",
  "Done. The good kind of tired-brain.",
  "Your attention did push-ups today. 💪",
  "Small loop, big compounding.",
  "That's how self-direction gets built — quietly, daily.",
];

/* Little encouragements shown as you move between phases. */
const NUDGES = [
  "Good — keep going.",
  "Nice and honest.",
  "That's the work.",
  "Onward.",
  "Momentum.",
  "Sharp.",
];

/* A few short, evidence-grounded notes shown on the About screen. */
const SCIENCE_NOTES = [
  "Metacognition — noticing and steering your own thinking — is one of the most transferable skills there is. Explicitly practising it tends to improve learning and self-regulation across very different tasks.",
  "The Plan → Monitor → Evaluate cycle this app walks you through every day is the backbone of self-regulated learning. Each session is one full turn of that loop.",
  "Implementation intentions (\"if X, then I will Y\") and mental contrasting (WOOP) are among the most reliably effective techniques for closing the gap between wanting and doing.",
  "Perspective-taking, assumption-testing, and reflective journaling are all forms of metacognitive monitoring — and they're trainable with short, regular reps rather than rare big efforts.",
  "Ten focused minutes a day, done consistently, beats an occasional long session. Consistency is the active ingredient.",
];

window.MC_DATA = {
  THEMES, EXERCISES, SESSION_PHASES, exerciseForDate, SCIENCE_NOTES,
  LEVELS, levelFor, MILESTONES, milestoneFor, CELEBRATIONS, NUDGES,
};
