const STORAGE_KEY = "kabunavi-learning-progress";

type ContentType = "glossary" | "article";

interface ProgressState {
  glossary: string[];
  article: string[];
}

const DEFAULT_STATE: ProgressState = {
  glossary: [],
  article: [],
};

function loadState(): ProgressState {
  if (typeof window === "undefined") return DEFAULT_STATE;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    return JSON.parse(raw);
  } catch {
    return DEFAULT_STATE;
  }
}

function saveState(state: ProgressState) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function isCompleted(type: ContentType, slug: string): boolean {
  const state = loadState();
  return state[type].includes(slug);
}

export function toggleCompletion(type: ContentType, slug: string): boolean {
  const state = loadState();
  const idx = state[type].indexOf(slug);
  if (idx >= 0) {
    state[type].splice(idx, 1);
    saveState(state);
    return false;
  } else {
    state[type].push(slug);
    saveState(state);
    return true;
  }
}

export function getCompletedSlugs(type: ContentType): string[] {
  return loadState()[type];
}

export function getCompletedCount(type: ContentType): number {
  return loadState()[type].length;
}
