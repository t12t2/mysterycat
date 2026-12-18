import type { ScoreEntry } from "./game-types";

const STORAGE_KEY = "wordguess-scores";
const MAX_SCORES = 10;
const MAX_NAME_LENGTH = 20;

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function parseScoreEntry(value: unknown): ScoreEntry | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return null;
  }

  const record = value as Record<string, unknown>;
  if (
    typeof record.id !== "string" ||
    record.id.length === 0 ||
    record.id.length > 64 ||
    typeof record.name !== "string" ||
    record.name.trim().length === 0 ||
    typeof record.score !== "number" ||
    !Number.isFinite(record.score) ||
    typeof record.date !== "string" ||
    record.date.length > 64 ||
    typeof record.word !== "string" ||
    !/^[A-Z]{5}$/.test(record.word) ||
    typeof record.guesses !== "number" ||
    !Number.isInteger(record.guesses) ||
    record.guesses < 1 ||
    record.guesses > 6
  ) {
    return null;
  }

  return {
    id: record.id,
    name: record.name.trim().slice(0, MAX_NAME_LENGTH),
    score: Math.max(0, Math.floor(record.score)),
    date: record.date,
    word: record.word,
    guesses: record.guesses,
  };
}

export function loadScores(): ScoreEntry[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return [];
    const parsed: unknown = JSON.parse(data);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map(parseScoreEntry)
      .filter((entry): entry is ScoreEntry => entry !== null)
      .sort((a, b) => b.score - a.score)
      .slice(0, MAX_SCORES);
  } catch {
    return [];
  }
}

export function addScore(name: string, score: number, word: string, guesses: number): ScoreEntry[] {
  const scores = loadScores();
  const sanitizedName = name.trim().slice(0, MAX_NAME_LENGTH) || "Anonymous";
  const sanitizedWord = word.toUpperCase().slice(0, 5);
  const entry: ScoreEntry = {
    id: generateId(),
    name: sanitizedName,
    score: Number.isFinite(score) ? Math.max(0, Math.floor(score)) : 0,
    date: new Date().toISOString(),
    word: sanitizedWord,
    guesses: Number.isInteger(guesses) ? Math.min(6, Math.max(1, guesses)) : 1,
  };

  scores.push(entry);
  scores.sort((a, b) => b.score - a.score);

  // Keep only top 10
  const trimmed = scores.slice(0, MAX_SCORES);

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
  } catch {
    // Storage full or unavailable — silently continue
  }

  return trimmed;
}

export function clearScores(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}
