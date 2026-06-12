"use client";

import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { getFirebaseServices } from "./firebase";
import { achievements, themes, type Difficulty, type Language, type ThemeKey } from "./game-data";
import type { AppData, ScoreRecord, Settings, User } from "./types";

const storageKey = "cari-mende-data-v1";
const services = typeof window === "undefined" ? null : getFirebaseServices();

const defaultSettings: Settings = {
  appearance: "system",
  language: "en",
  sound: true,
};

const initialData: AppData = {
  users: [],
  scores: [],
  history: [],
  sessionUserId: null,
  settings: defaultSettings,
};

type RegisterInput = {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
};

type Store = {
  data: AppData;
  ready: boolean;
  currentUser: User | null;
  firebaseEnabled: boolean;
  register: (input: RegisterInput) => Promise<boolean>;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  updateProfile: (input: { username: string; avatarSeed: string }) => Promise<boolean>;
  saveGame: (payload: Omit<ScoreRecord, "id" | "userId" | "username" | "createdAt">) => Promise<void>;
  updateSettings: (settings: Partial<Settings>) => void;
  stats: {
    totalGames: number;
    bestScore: number;
    averageTime: number;
    favoriteTheme: string;
    hardGames: number;
    currentRank: number | null;
    achievementCount: number;
    unlocked: string[];
  };
};

const StoreContext = createContext<Store | null>(null);

function loadLocalData(): AppData {
  if (typeof window === "undefined") return initialData;
  const saved = window.localStorage.getItem(storageKey);
  if (!saved) return initialData;

  try {
    const parsed = JSON.parse(saved) as AppData;
    return {
      ...initialData,
      ...parsed,
      users: parsed.users ?? [],
      scores: parsed.scores ?? [],
      history: parsed.history ?? [],
      settings: { ...defaultSettings, ...parsed.settings },
    };
  } catch {
    return initialData;
  }
}

function getUnlocked(history: ScoreRecord[]) {
  const uniqueThemes = new Set(history.map((item) => item.theme));
  const days = new Set(history.map((item) => item.createdAt.slice(0, 10)));
  const unlocked = new Set<string>();

  if (history.length >= 1) unlocked.add("first-victory");
  if (history.length >= 10) unlocked.add("ten-games");
  if (history.length >= 50) unlocked.add("fifty-games");
  if (history.length >= 100) unlocked.add("hundred-games");
  if (history.some((item) => item.completionTime < 60)) unlocked.add("under-minute");
  if (history.some((item) => item.completionTime < 30)) unlocked.add("under-thirty");
  if (history.some((item) => item.difficulty === "hard")) unlocked.add("hard-mode");
  if (uniqueThemes.size >= themes.length) unlocked.add("all-themes");
  if (days.size >= 7) unlocked.add("seven-days");
  if (days.size >= 30) unlocked.add("thirty-days");

  return [...unlocked];
}

function playTone(settings: Settings, kind: "click" | "found" | "complete") {
  if (!settings.sound || typeof window === "undefined") return;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;

  const context = new AudioContext();
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const frequencies = { click: 220, found: 520, complete: 720 };
  oscillator.frequency.value = frequencies[kind];
  gain.gain.value = 0.04;
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start();
  oscillator.stop(context.currentTime + 0.08);
}

function parseRecord(id: string, data: Record<string, unknown>): ScoreRecord {
  return {
    id,
    userId: String(data.userId ?? ""),
    username: String(data.username ?? ""),
    theme: String(data.theme ?? "food") as ThemeKey,
    language: String(data.language ?? "en") as Language,
    difficulty: String(data.difficulty ?? "easy") as Difficulty,
    score: Number(data.score ?? 0),
    completionTime: Number(data.completionTime ?? 0),
    createdAt: String(data.createdAt ?? new Date().toISOString()),
  };
}

function parseUser(id: string, data: Record<string, unknown>): User {
  return {
    id,
    username: String(data.username ?? ""),
    email: String(data.email ?? ""),
    avatarSeed: String(data.avatarSeed ?? data.username ?? ""),
    createdAt: String(data.createdAt ?? new Date().toISOString()),
  };
}

function isDuplicateGame(records: ScoreRecord[], userId: string, payload: Omit<ScoreRecord, "id" | "userId" | "username" | "createdAt">) {
  return records.some(
    (record) =>
      record.userId === userId &&
      record.theme === payload.theme &&
      record.language === payload.language &&
      record.difficulty === payload.difficulty &&
      record.score === payload.score &&
      record.completionTime === payload.completionTime &&
      Date.now() - new Date(record.createdAt).getTime() < 5000,
  );
}

declare global {
  interface Window {
    webkitAudioContext?: typeof AudioContext;
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(initialData);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => {
      setData(loadLocalData());
      if (!services) {
        setReady(true);
      }
    }, 0);
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    window.localStorage.setItem(storageKey, JSON.stringify(data));
    const root = document.documentElement;
    const shouldDark =
      data.settings.appearance === "dark" ||
      (data.settings.appearance === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    root.classList.toggle("dark", shouldDark);
  }, [data]);

  useEffect(() => {
    if (!services) return;

    const unsubscribeAuth = onAuthStateChanged(services.auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setData((current) => ({ ...current, sessionUserId: null, history: [] }));
        setReady(true);
        return;
      }

      const userRef = doc(services.db, "users", firebaseUser.uid);
      const snapshot = await getDoc(userRef);
      const fallbackUser: User = {
        id: firebaseUser.uid,
        username: firebaseUser.displayName || firebaseUser.email?.split("@")[0] || "player",
        email: firebaseUser.email ?? "",
        avatarSeed: firebaseUser.displayName || firebaseUser.email?.split("@")[0] || "player",
        createdAt: new Date().toISOString(),
      };
      const profile = snapshot.exists() ? parseUser(snapshot.id, snapshot.data()) : fallbackUser;

      if (!snapshot.exists()) {
        await setDoc(userRef, {
          ...profile,
          usernameLower: profile.username.toLowerCase(),
          createdAt: profile.createdAt,
          updatedAt: serverTimestamp(),
        });
      }

      setData((current) => ({
        ...current,
        users: [profile],
        sessionUserId: profile.id,
      }));
      setReady(true);
    });

    const unsubscribeScores = onSnapshot(collection(services.db, "scores"), (snapshot) => {
      setData((current) => ({
        ...current,
        scores: snapshot.docs.map((item) => parseRecord(item.id, item.data())),
      }));
    });

    return () => {
      unsubscribeAuth();
      unsubscribeScores();
    };
  }, []);

  const currentUser = data.users.find((user) => user.id === data.sessionUserId) ?? null;

  useEffect(() => {
    if (!services || !currentUser) return;
    const historyQuery = query(collection(services.db, "history"), where("userId", "==", currentUser.id));
    return onSnapshot(historyQuery, (snapshot) => {
      setData((current) => ({
        ...current,
        history: snapshot.docs.map((item) => parseRecord(item.id, item.data())),
      }));
    });
  }, [currentUser]);

  const userHistory = data.history.filter((item) => item.userId === currentUser?.id);
  const unlocked = getUnlocked(userHistory);
  const ranked = [...data.scores].sort((a, b) => b.score - a.score);
  const userBestIndex = currentUser ? ranked.findIndex((item) => item.userId === currentUser.id) : -1;

  const stats = useMemo(
    () => ({
      totalGames: userHistory.length,
      bestScore: userHistory.reduce((best, item) => Math.max(best, item.score), 0),
      averageTime: userHistory.length
        ? Math.round(userHistory.reduce((sum, item) => sum + item.completionTime, 0) / userHistory.length)
        : 0,
      favoriteTheme:
        Object.entries(
          userHistory.reduce<Record<string, number>>((acc, item) => {
            acc[item.theme] = (acc[item.theme] ?? 0) + 1;
            return acc;
          }, {}),
        ).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "None yet",
      hardGames: userHistory.filter((item) => item.difficulty === "hard").length,
      currentRank: userBestIndex >= 0 ? userBestIndex + 1 : null,
      achievementCount: unlocked.length,
      unlocked,
    }),
    [unlocked, userBestIndex, userHistory],
  );

  const value = useMemo<Store>(
    () => ({
      data,
      ready,
      currentUser,
      firebaseEnabled: Boolean(services),
      stats,
      async register(input) {
        const username = input.username.trim();
        const email = input.email.trim().toLowerCase();

        if (!username || !email || !input.password) {
          toast.error("Please fill in every field.");
          return false;
        }
        if (input.password !== input.confirmPassword) {
          toast.error("Passwords do not match.");
          return false;
        }

        try {
          if (services) {
            const usernameQuery = query(collection(services.db, "users"), where("usernameLower", "==", username.toLowerCase()));
            const usernameSnapshot = await getDocs(usernameQuery);
            if (!usernameSnapshot.empty) {
              toast.error("Username already taken.");
              return false;
            }

            const credential = await createUserWithEmailAndPassword(services.auth, email, input.password);
            const user: User = {
              id: credential.user.uid,
              username,
              email,
              avatarSeed: username,
              createdAt: new Date().toISOString(),
            };
            await setDoc(doc(services.db, "users", user.id), {
              ...user,
              usernameLower: username.toLowerCase(),
              totalGames: 0,
              bestScore: 0,
              averageTime: 0,
              favoriteTheme: "",
              achievements: [],
              createdAt: user.createdAt,
              updatedAt: serverTimestamp(),
            });
          } else {
            if (data.users.some((user) => user.username.toLowerCase() === username.toLowerCase())) {
              toast.error("Username already taken.");
              return false;
            }
            if (data.users.some((user) => user.email.toLowerCase() === email)) {
              toast.error("Email already registered.");
              return false;
            }
            const user: User = {
              id: crypto.randomUUID(),
              username,
              email,
              password: input.password,
              avatarSeed: username,
              createdAt: new Date().toISOString(),
            };
            setData((current) => ({ ...current, users: [...current.users, user], sessionUserId: user.id }));
          }

          playTone(data.settings, "complete");
          toast.success(`Welcome, ${username}!`);
          return true;
        } catch (error) {
          toast.error(error instanceof Error ? error.message : "Registration failed.");
          return false;
        }
      },
      async login(email, password) {
        try {
          if (services) {
            await signInWithEmailAndPassword(services.auth, email.trim().toLowerCase(), password);
          } else {
            const user = data.users.find((item) => item.email.toLowerCase() === email.trim().toLowerCase() && item.password === password);
            if (!user) {
              toast.error("Wrong email or password.");
              return false;
            }
            setData((current) => ({ ...current, sessionUserId: user.id }));
          }

          playTone(data.settings, "click");
          toast.success("Welcome back!");
          return true;
        } catch {
          toast.error("Wrong email or password.");
          return false;
        }
      },
      async logout() {
        if (services) {
          await signOut(services.auth);
        } else {
          setData((current) => ({ ...current, sessionUserId: null }));
        }
        toast("Logged out.");
      },
      async updateProfile(input) {
        if (!currentUser) return false;
        const username = input.username.trim();
        const avatarSeed = input.avatarSeed.trim() || username;

        if (!username) {
          toast.error("Username cannot be empty.");
          return false;
        }

        try {
          if (services) {
            const usernameQuery = query(collection(services.db, "users"), where("usernameLower", "==", username.toLowerCase()));
            const usernameSnapshot = await getDocs(usernameQuery);
            if (usernameSnapshot.docs.some((item) => item.id !== currentUser.id)) {
              toast.error("Username already taken.");
              return false;
            }
            await updateDoc(doc(services.db, "users", currentUser.id), {
              username,
              avatarSeed,
              usernameLower: username.toLowerCase(),
              updatedAt: serverTimestamp(),
            });
            const batch = writeBatch(services.db);
            data.scores
              .filter((score) => score.userId === currentUser.id)
              .forEach((score) => batch.update(doc(services.db, "scores", score.id), { username }));
            data.history
              .filter((item) => item.userId === currentUser.id)
              .forEach((item) => batch.update(doc(services.db, "history", item.id), { username }));
            await batch.commit();
          }

          setData((current) => ({
            ...current,
            users: current.users.map((user) => (user.id === currentUser.id ? { ...user, username, avatarSeed } : user)),
            scores: current.scores.map((score) => (score.userId === currentUser.id ? { ...score, username } : score)),
            history: current.history.map((item) => (item.userId === currentUser.id ? { ...item, username } : item)),
          }));
          playTone(data.settings, "click");
          toast.success("Profile updated.");
          return true;
        } catch (error) {
          toast.error(error instanceof Error ? error.message : "Profile update failed.");
          return false;
        }
      },
      async saveGame(payload) {
        if (!currentUser) return;
        if (isDuplicateGame(data.history, currentUser.id, payload)) return;

        const record: ScoreRecord = {
          ...payload,
          id: crypto.randomUUID(),
          userId: currentUser.id,
          username: currentUser.username,
          createdAt: new Date().toISOString(),
        };
        const before = getUnlocked(userHistory).length;
        const nextHistory = [...userHistory, record];
        const after = getUnlocked(nextHistory).length;

        setData((current) => ({
          ...current,
          scores: [...current.scores, record],
          history: [...current.history, record],
        }));

        if (services) {
          const firestoreRecord = { ...record, createdAt: record.createdAt, createdAtServer: serverTimestamp() };
          await Promise.all([
            addDoc(collection(services.db, "scores"), firestoreRecord),
            addDoc(collection(services.db, "history"), firestoreRecord),
            updateDoc(doc(services.db, "users", currentUser.id), {
              totalGames: nextHistory.length,
              bestScore: Math.max(...nextHistory.map((item) => item.score)),
              averageTime: Math.round(nextHistory.reduce((sum, item) => sum + item.completionTime, 0) / nextHistory.length),
              favoriteTheme:
                Object.entries(
                  nextHistory.reduce<Record<string, number>>((acc, item) => {
                    acc[item.theme] = (acc[item.theme] ?? 0) + 1;
                    return acc;
                  }, {}),
                ).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "",
              achievements: getUnlocked(nextHistory),
              updatedAt: serverTimestamp(),
            }),
          ]);
        }

        playTone(data.settings, "complete");
        toast.success(after > before ? "Achievement unlocked!" : "Score saved!");
      },
      updateSettings(settings) {
        setData((current) => ({ ...current, settings: { ...current.settings, ...settings } }));
        playTone(data.settings, "click");
      },
    }),
    [currentUser, data, ready, stats, userHistory],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const value = useContext(StoreContext);
  if (!value) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return value;
}

export function labelForTheme(theme: ThemeKey) {
  return themes.find((item) => item.key === theme)?.label ?? theme;
}

export function labelForDifficulty(difficulty: Difficulty) {
  return difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
}

export function labelForLanguage(language: Language) {
  return language === "en" ? "English" : "Bahasa Melayu";
}

export { achievements };
