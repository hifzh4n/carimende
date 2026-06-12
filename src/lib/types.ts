import type { Difficulty, Language, ThemeKey } from "./game-data";

export type User = {
  id: string;
  username: string;
  email: string;
  password?: string;
  avatarSeed: string;
  createdAt: string;
};

export type ScoreRecord = {
  id: string;
  userId: string;
  username: string;
  theme: ThemeKey;
  language: Language;
  difficulty: Difficulty;
  score: number;
  completionTime: number;
  createdAt: string;
};

export type Settings = {
  appearance: "light" | "dark" | "system";
  language: Language;
  sound: boolean;
};

export type AppData = {
  users: User[];
  scores: ScoreRecord[];
  history: ScoreRecord[];
  sessionUserId: string | null;
  settings: Settings;
};

export type GameSelection = {
  theme: ThemeKey;
  language: Language;
  difficulty: Difficulty;
};
