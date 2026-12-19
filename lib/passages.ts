import type { Difficulty, TextCategory } from "@/types/typing";

const COMMON_EASY = [
  "the", "and", "for", "are", "but", "not", "you", "all", "can", "had", "her", "was", "one", "our",
  "out", "day", "get", "has", "him", "his", "how", "man", "new", "now", "old", "see", "two", "way",
  "who", "boy", "did", "its", "let", "put", "say", "she", "too", "use", "time", "very", "when", "come",
  "made", "find", "here", "make", "many", "more", "some", "take", "than", "them", "well", "were", "work",
  "year", "back", "good", "just", "know", "like", "long", "look", "most", "much", "name", "need", "only",
  "over", "part", "read", "same", "show", "side", "talk", "tell", "that", "they", "this", "turn", "want",
  "word", "call", "down", "even", "fast", "form", "give", "hand", "help", "high", "home", "keep", "kind",
  "last", "left", "life", "line", "live", "mean", "mind", "move", "near", "next", "open", "plan", "play",
  "real", "room", "seem", "step", "stop", "sure", "team", "test", "then", "true", "type", "walk", "week",
];

const COMMON_MEDIUM = [
  "about", "after", "again", "always", "around", "because", "before", "better", "between", "build",
  "change", "clear", "close", "common", "create", "design", "detail", "direct", "driven", "early",
  "energy", "enough", "every", "faster", "focus", "follow", "friend", "future", "global", "growth",
  "habits", "health", "impact", "inside", "launch", "layers", "learn", "letter", "level", "light",
  "listen", "local", "logic", "maker", "market", "matter", "memory", "method", "metric", "minute",
  "modern", "moment", "motion", "native", "natural", "never", "notice", "number", "object", "office",
  "online", "option", "order", "output", "people", "person", "phrase", "place", "planet", "point",
  "policy", "power", "press", "pretty", "price", "print", "public", "quick", "quiet", "quite",
  "rather", "reach", "ready", "reason", "record", "reduce", "report", "result", "return", "review",
  "rhythm", "right", "round", "scale", "score", "screen", "search", "second", "select", "sense",
  "series", "shape", "share", "sharp", "short", "signal", "simple", "single", "skill", "small",
  "smart", "smooth", "social", "solid", "sound", "source", "space", "speed", "spend", "stack",
  "stage", "start", "state", "steady", "still", "story", "stream", "strong", "study", "style",
  "system", "table", "target", "think", "three", "today", "total", "track", "trade", "train",
  "trend", "trust", "under", "until", "value", "video", "voice", "watch", "water", "where",
  "which", "while", "whole", "world", "would", "write", "wrong", "young",
];

const COMMON_HARD = [
  "accurate", "activity", "analysis", "approach", "argument", "assembly", "baseline", "behavior",
  "boundary", "building", "calendar", "campaign", "capacity", "category", "centered", "challenge",
  "character", "checking", "climbing", "collapse", "complete", "compound", "computer", "concept",
  "concrete", "conflict", "consider", "constant", "contrast", "controls", "creative", "criteria",
  "critical", "currency", "customer", "database", "decision", "decrease", "delivery", "describe",
  "dialogue", "different", "direction", "discover", "distance", "document", "duration", "dynamics",
  "effective", "efficiency", "elements", "emerging", "emphasis", "engineer", "equation", "evaluate",
  "evidence", "exchange", "exercise", "expected", "explicit", "feedback", "flexibility", "forecast",
  "fraction", "fragment", "frequent", "function", "generate", "geometry", "gradient", "guidance",
  "hardware", "headline", "identity", "increase", "indicate", "industry", "informed", "instance",
  "integral", "interact", "interest", "interval", "keyboard", "language", "learning", "leverage",
  "lifetime", "location", "magazine", "maintain", "material", "measured", "mechanic", "metadata",
  "mistake", "momentum", "monitor", "movement", "multiple", "negative", "networks", "notation",
  "objective", "observer", "operator", "optimize", "optional", "ordinary", "organize", "original",
  "outcome", "overhead", "overview", "parallel", "password", "patterns", "pipeline", "platform",
  "position", "possible", "practice", "precision", "presence", "pressure", "previous", "priority",
  "probable", "progress", "property", "protocol", "provider", "question", "reaction", "recovery",
  "relative", "reliable", "remember", "rendered", "required", "research", "resource", "response",
  "revision", "schedule", "seamless", "security", "selected", "semantic", "sequence", "severity",
  "shortcut", "simplify", "software", "solution", "specific", "spectrum", "standard", "strategy",
  "strength", "structure", "subtract", "summary", "supplies", "surprise", "symmetry", "template",
  "terminal", "thinking", "timeline", "together", "transfer", "transmit", "triangle", "ultimate",
  "username", "validate", "variable", "velocity", "vertical", "workflow",
];

const ADVANCED_VOCAB = [
  "aberration", "acumen", "aesthetic", "algorithmic", "alacrity", "ambiguous", "anachronism", "anomaly",
  "antithesis", "articulate", "asymptotic", "audacity", "autonomous", "axiomatic", "benevolent", "cacophony",
  "calibration", "capricious", "catalyst", "cognition", "coherent", "colloquial", "commensurate", "concise",
  "conjecture", "conspicuous", "contingent", "convergence", "corollary", "criterion", "deliberate", "dexterity",
  "dichotomy", "didactic", "discrepancy", "eclectic", "efficacy", "empirical", "ephemeral", "equanimity",
  "equivocal", "ergonomic", "esoteric", "exacerbate", "exigent", "expedient", "extrapolate", "fastidious",
  "formidable", "granularity", "heuristic", "hierarchy", "homogeneous", "hypothesis", "idiosyncrasy", "immutable",
  "impetus", "incisive", "incongruous", "indefatigable", "inevitable", "inference", "inherent", "innate",
  "inquisitive", "intermittent", "intractable", "intrinsic", "iterate", "juxtapose", "kinesthetic", "laconic",
  "latency", "lucid", "malleable", "meticulous", "mitigate", "mnemonics", "modulated", "nuanced",
  "obfuscate", "orthogonal", "oscillation", "paradigm", "paradox", "parsimony", "pedantic", "perceptible",
  "perseverance", "perspicacious", "phenomenon", "pragmatic", "precipitate", "precursor", "proclivity", "proficiency",
  "propensity", "quantitative", "quintessential", "recalibration", "reciprocal", "resilience", "reticent", "rigorous",
  "salient", "scrutiny", "serendipity", "stochastic", "subsequent", "succinct", "superfluous", "synthesis",
  "tactile", "tangential", "tenacious", "trajectory", "ubiquitous", "unambiguous", "underlying", "veracity",
  "vestigial", "vigilance", "volition", "zenith",
];

const PROGRAMMING_PASSAGES: Record<Difficulty, string[]> = {
  easy: [
    "const total = items.length; let count = 0; for (let i = 0; i < total; i++) { count += items[i]; }",
    "function add(a: number, b: number) { return a + b; } const sum = add(12, 30);",
    "const user = { name: \"Alex\", active: true, score: 94 }; console.log(user.name);",
    "if (isReady && count > 0) { startTimer(); } else { resetState(); }",
    "const names = [\"lin\", \"sam\", \"eva\"].map((n) => n.toUpperCase());",
  ],
  medium: [
    "export function clamp(value: number, min: number, max: number): number { return Math.min(max, Math.max(min, value)); }",
    "const filtered = records.filter((item) => item.accuracy >= 95).sort((a, b) => b.wpm - a.wpm);",
    "async function fetchMetrics(url: string) { const res = await fetch(url); if (!res.ok) throw new Error(\"Request failed\"); return res.json(); }",
    "const frequency = chars.reduce<Record<string, number>>((acc, ch) => { acc[ch] = (acc[ch] ?? 0) + 1; return acc; }, {});",
    "type KeyMetric = { key: string; errors: number; attempts: number }; const rate = (m: KeyMetric) => m.errors / Math.max(1, m.attempts);",
  ],
  hard: [
    "export function computeConsistency(samples: number[]): number { if (samples.length < 2) return 100; const mean = samples.reduce((a, b) => a + b, 0) / samples.length; const variance = samples.reduce((s, x) => s + (x - mean) ** 2, 0) / samples.length; return Math.round(Math.max(0, 100 - (Math.sqrt(variance) / mean) * 100)); }",
    "const cache = new Map<string, Promise<Response>>(); export const loadOnce = (key: string, init: () => Promise<Response>) => cache.get(key) ?? cache.set(key, init()).get(key)!;",
    "interface RetryConfig { retries: number; baseMs: number; } const backoff = ({ retries, baseMs }: RetryConfig, attempt: number) => attempt >= retries ? -1 : baseMs * 2 ** attempt;",
    "SELECT date_trunc('day', created_at) AS day, ROUND(AVG(wpm), 1) AS avg_wpm, COUNT(*) AS sessions FROM typing_tests WHERE accuracy >= 90 GROUP BY day ORDER BY day DESC LIMIT 14;",
  ],
  expert: [
    "type DeepPartial<T> = { [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K] }; export const merge = <T extends Record<string, unknown>>(a: T, b: DeepPartial<T>): T => ({ ...a, ...b });",
    "const parsePairs = (input: string) => [...input.matchAll(/([a-z_]+)=(\"[^\"]*\"|[^\\s;]+)/gi)].map(([, k, v]) => [k, v.replace(/^\"|\"$/g, \"\")] as const);",
    "try { const payload = schema.parse(JSON.parse(rawBody)); return Response.json({ ok: true, data: payload }, { status: 200 }); } catch (err) { return Response.json({ error: String(err) }, { status: 400 }); }",
    "git rebase -i HEAD~4 && npm run lint -- --max-warnings=0 && npx tsc --noEmit && next build",
  ],
};

const PUNCTUATION_SENTENCES: Record<Difficulty, string[]> = {
  easy: [
    "Good typing feels calm, steady, and light. Focus on clean rhythm before chasing speed.",
    "Small habits add up quickly: pause, breathe, relax your shoulders, and keep your eyes ahead.",
    "Accuracy builds velocity naturally. When you miss fewer keys, every second counts for more.",
    "Read one word ahead! It helps your fingers transition smoothly between common phrases.",
  ],
  medium: [
    "\"Speed is a byproduct of precision,\" she noted; \"rushing only multiplies backspaces.\"",
    "Wait—did you notice how commas, colons, and dashes slow down your cadence? Track them explicitly!",
    "In practice, 98% accuracy at 62 WPM beats 87% at 75 WPM: fewer corrections, smoother flow, less fatigue.",
    "Every session leaves clues: mistyped vowels, swapped pairs (like 'c' and 'k'), or hesitant shifts.",
  ],
  hard: [
    "Wait a second! Shouldn't we measure both raw speed—before corrections—and net WPM, after factoring in errors?",
    "Designers love crisp systems: 1px borders, tabular numbers (e.g., 84.2 WPM), and restrained contrast—nothing superfluous.",
    "Ask three questions after each drill: What slipped? Why did I hesitate? What's the single adjustment for tomorrow?",
    "Don't guess; verify! Whether debugging a race condition or refining key transitions, evidence beats intuition—every single time.",
  ],
  expert: [
    "\"Precision isn't perfectionism,\" wrote the editor (p. 142); \"it's noticing the 2% that quietly drains 20% of your pace—then fixing it!\"",
    "Check the edge cases: trailing spaces, nested quotes (\"like 'this'\"), em-dashes—without spaces—and acronyms like HTTP/2, JSON, and SQL.",
    "Wait: are your errors clustered near punctuation (.,;:?!), shifted capitals (A–Z), or long words? Let's isolate them one variable at a time!",
    "Compare baseline vs. target: 68.4 -> 76.0 WPM (+11.1%), accuracy 93.2% -> 97.5%; consistency climbed from 74% to 88% in 10 days!",
  ],
};

const NUMBERS_SYMBOLS_EASY = [
  "10", "24", "35", "48", "56", "67", "79", "82", "90", "100", "2026", "15s", "30s", "60s",
  "12:30", "08:45", "3.14", "99%", "50%", "25%", "#1", "#4", "$19", "$45", "a+b", "x-y",
];

const NUMBERS_SYMBOLS_MEDIUM = [
  "14.8%", "$1,250", "2026-12-19", "192.168.1.1", "v2.4.0", "8080/api", "user_01", "(42+8)",
  "98.5%", "3:15pm", "100ms", "64GB", "128px", "7/10", "3.5x", "#38bdf8", "404!", "200 OK",
  "~25%", "[0..9]", "a >= b", "c != d", "q&a", "50/50",
];

const NUMBERS_SYMBOLS_HARD = [
  "fn(x)=x^2+3", "100*0.85=85", "$4,829.95", "2026/09/30", "SHA-256", "TLS_1.3", "O(n*log(n))",
  "10^-6", "{id:409}", "arr[i+1]", "127.0.0.1:3000", "99.98%", "<div/>", "a&&b||c", "0xFF1A",
  "regex:/[A-Z]+/", "+1-555-0194", "1,024KB", "2^10=1024", "p<0.05",
];

const NUMBERS_SYMBOLS_EXPERT = [
  "https://api.v3.dev/metrics?limit=50&sort=-wpm", "env[OPENAI_API_KEY]=sk-***",
  "calc(100vw - 2.5rem)", "rgba(56,189,248,0.18)", "SELECT*FROM(users)LIMIT=25;",
  "diff:+14.7%/-3.2%", "^[a-z0-9._%+-]+@[a-z0-9.-]+$", "0b1011_0100", "cron:*/15_*_*_*_*",
  "price=$19.99*(1+0.0825)", "idx[i][j]+=val[k]??0;", "HTTP/3:443->204",
];

function seededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function pickWords(pool: string[], count: number, rand: () => number): string[] {
  const result: string[] = [];
  let prev = "";
  for (let i = 0; i < count; i++) {
    let candidate = pool[Math.floor(rand() * pool.length)];
    if (candidate === prev && pool.length > 1) {
      candidate = pool[(Math.floor(rand() * (pool.length - 1)) + 1) % pool.length];
    }
    prev = candidate;
    result.push(candidate);
  }
  return result;
}

function pickPassages(passages: string[], targetWords: number, rand: () => number): string {
  const shuffled = [...passages].sort(() => rand() - 0.5);
  const chunks: string[] = [];
  let wordsSoFar = 0;
  let idx = 0;
  while (wordsSoFar < targetWords) {
    const next = shuffled[idx % shuffled.length];
    chunks.push(next);
    wordsSoFar += next.split(/\s+/).length;
    idx++;
  }
  return chunks.join(" ");
}

function trimToWordCount(text: string, wordCount: number): string {
  const tokens = text.trim().split(/\s+/).filter(Boolean);
  if (tokens.length >= wordCount) {
    return tokens.slice(0, wordCount).join(" ");
  }
  return tokens.join(" ");
}

export function generatePassage(options: {
  category: TextCategory;
  difficulty: Difficulty;
  wordCount: number;
  customText?: string;
  seed?: number;
}): string {
  const { category, difficulty, wordCount, customText, seed = Date.now() } = options;
  const target = Math.max(5, wordCount);

  if (category === "custom" && customText && customText.trim().length > 0) {
    const cleaned = customText.replace(/\s+/g, " ").trim();
    return cleaned;
  }

  const rand = seededRandom(seed);

  if (category === "common") {
    const pool =
      difficulty === "easy"
        ? COMMON_EASY
        : difficulty === "medium"
        ? [...COMMON_EASY.slice(0, 40), ...COMMON_MEDIUM]
        : difficulty === "hard"
        ? [...COMMON_MEDIUM, ...COMMON_HARD.slice(0, 80)]
        : COMMON_HARD;
    const words = pickWords(pool, target, rand);
    return words.join(" ");
  }

  if (category === "advanced") {
    const pool =
      difficulty === "easy"
        ? [...COMMON_MEDIUM, ...ADVANCED_VOCAB.slice(0, 35)]
        : difficulty === "medium"
        ? [...COMMON_HARD.slice(0, 60), ...ADVANCED_VOCAB.slice(0, 75)]
        : ADVANCED_VOCAB;
    return pickWords(pool, target, rand).join(" ");
  }

  if (category === "programming") {
    const text = pickPassages(PROGRAMMING_PASSAGES[difficulty], target, rand);
    return trimToWordCount(text, target);
  }

  if (category === "punctuation") {
    const text = pickPassages(PUNCTUATION_SENTENCES[difficulty], target, rand);
    return trimToWordCount(text, target);
  }

  if (category === "numbers") {
    const pool =
      difficulty === "easy"
        ? [...COMMON_EASY.slice(0, 25), ...NUMBERS_SYMBOLS_EASY]
        : difficulty === "medium"
        ? [...NUMBERS_SYMBOLS_EASY, ...NUMBERS_SYMBOLS_MEDIUM]
        : difficulty === "hard"
        ? [...NUMBERS_SYMBOLS_MEDIUM, ...NUMBERS_SYMBOLS_HARD]
        : [...NUMBERS_SYMBOLS_HARD, ...NUMBERS_SYMBOLS_EXPERT];
    return pickWords(pool, target, rand).join(" ");
  }

  // Mixed text: blend words, punctuation, numbers, and occasional capitals
  const baseWords =
    difficulty === "easy"
      ? COMMON_EASY
      : difficulty === "medium"
      ? [...COMMON_MEDIUM, ...COMMON_HARD.slice(0, 40)]
      : [...COMMON_HARD, ...ADVANCED_VOCAB.slice(0, 50)];
  const symPool =
    difficulty === "easy"
      ? NUMBERS_SYMBOLS_EASY.slice(0, 12)
      : difficulty === "medium"
      ? NUMBERS_SYMBOLS_MEDIUM
      : NUMBERS_SYMBOLS_HARD;

  const words: string[] = [];
  for (let i = 0; i < target; i++) {
    const roll = rand();
    if (roll < 0.14) {
      words.push(symPool[Math.floor(rand() * symPool.length)]);
    } else {
      let w = baseWords[Math.floor(rand() * baseWords.length)];
      if (i === 0 || (i > 0 && /[.!?]$/.test(words[i - 1]))) {
        w = w.charAt(0).toUpperCase() + w.slice(1);
      } else if (difficulty !== "easy" && rand() < 0.12) {
        w = w.charAt(0).toUpperCase() + w.slice(1);
      }
      if (rand() < 0.16 && i < target - 1) {
        const marks = difficulty === "easy" ? [",", "."] : [",", ".", ";", ":", "!", "?"];
        w += marks[Math.floor(rand() * marks.length)];
      }
      words.push(w);
    }
  }
  return words.join(" ");
}

export const CATEGORY_META: Record<
  TextCategory,
  { label: string; shortLabel: string; description: string }
> = {
  common: {
    label: "Common English",
    shortLabel: "Common",
    description: "High-frequency words for pure rhythm and fluency.",
  },
  advanced: {
    label: "Advanced Vocabulary",
    shortLabel: "Advanced",
    description: "Longer, precise English terms to test endurance.",
  },
  programming: {
    label: "Programming",
    shortLabel: "Code",
    description: "TypeScript, SQL, and shell snippets with brackets and symbols.",
  },
  numbers: {
    label: "Numbers & Symbols",
    shortLabel: "Numbers",
    description: "Top-row digits, ratios, versions, and operators.",
  },
  punctuation: {
    label: "Punctuation Practice",
    shortLabel: "Punctuation",
    description: "Quotes, colons, dashes, and capitals in natural prose.",
  },
  mixed: {
    label: "Mixed Text",
    shortLabel: "Mixed",
    description: "Balanced blend of prose, capitals, punctuation, and numbers.",
  },
  custom: {
    label: "Custom Text",
    shortLabel: "Custom",
    description: "Paste or write your own passage to practice.",
  },
};

export const DIFFICULTY_META: Record<
  Difficulty,
  { label: string; description: string }
> = {
  easy: { label: "Easy", description: "Short words & light syntax" },
  medium: { label: "Medium", description: "Balanced everyday text" },
  hard: { label: "Hard", description: "Complex vocabulary & structure" },
  expert: { label: "Expert", description: "Dense symbols & precision" },
};
