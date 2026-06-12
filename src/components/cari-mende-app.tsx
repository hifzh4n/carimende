"use client";

import {
  Award,
  BookOpen,
  BriefcaseBusiness,
  Car,
  Check,
  ChevronLeft,
  Cookie,
  Cpu,
  Crown,
  Eye,
  EyeOff,
  Gauge,
  Globe2,
  History,
  Home,
  Languages,
  Leaf,
  LogOut,
  Medal,
  Moon,
  Play,
  Rabbit,
  RotateCcw,
  Settings,
  Sparkles,
  Sun,
  Trophy,
  User,
  Volume2,
  VolumeX,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { NextIntlClientProvider, useTranslations } from "next-intl";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Toaster } from "sonner";
import { achievements, difficulties, themes, type Difficulty, type Language, type ThemeKey } from "@/lib/game-data";
import { messages } from "@/lib/messages";
import { calculateScore, cellId, formatTime, generatePuzzle, isStraightSelection, type Puzzle } from "@/lib/puzzle";
import { labelForDifficulty, labelForLanguage, labelForTheme, StoreProvider, useStore } from "@/lib/store";

type PageKind =
  | "home"
  | "login"
  | "register"
  | "theme"
  | "language"
  | "difficulty"
  | "play"
  | "leaderboard"
  | "history"
  | "profile"
  | "settings";

const iconMap = {
  Cookie,
  Rabbit,
  Trophy,
  Globe2,
  BookOpen,
  Cpu,
  Leaf,
  BriefcaseBusiness,
  Car,
  Sparkles,
};

export function CariMendeApp({ page }: { page: PageKind }) {
  return (
    <StoreProvider>
      <LocalizedApp page={page} />
      <Toaster position="top-center" richColors />
    </StoreProvider>
  );
}

function LocalizedApp({ page }: { page: PageKind }) {
  const { data } = useStore();

  return (
    <NextIntlClientProvider locale={data.settings.language} messages={messages[data.settings.language]} timeZone="Asia/Kuala_Lumpur">
      <AppFrame page={page} />
    </NextIntlClientProvider>
  );
}

function AppFrame({ page }: { page: PageKind }) {
  const { currentUser, ready } = useStore();
  const pathname = usePathname();
  const showNav = currentUser && !["/login", "/register"].includes(pathname);

  return (
    <div className="min-h-dvh bg-[var(--background)] text-[var(--text)]">
      <Header />
      <div className="mx-auto flex min-h-dvh w-full max-w-6xl flex-col px-4 pb-24 pt-24 sm:px-6 lg:px-8">
        <main className="flex-1 py-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 10, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              {!ready ? (
                <div className="empty-state">Loading Cari Mende...</div>
              ) : !currentUser && !["login", "register"].includes(page) ? (
                <AuthGate />
              ) : (
                <>
                  {page === "home" && <HomePage />}
                  {page === "login" && <LoginPage />}
                  {page === "register" && <RegisterPage />}
                  {page === "theme" && <ThemePage />}
                  {page === "language" && <LanguagePage />}
                  {page === "difficulty" && <DifficultyPage />}
                  {page === "play" && <PlayPage />}
                  {page === "leaderboard" && <LeaderboardPage />}
                  {page === "history" && <HistoryPage />}
                  {page === "profile" && <ProfilePage />}
                  {page === "settings" && <SettingsPage />}
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
      {showNav && <BottomNav />}
    </div>
  );
}

function Header() {
  const t = useTranslations();

  return (
    <header className="app-header">
      <div className="app-header-inner">
        <Link href="/" className="flex min-w-0 items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-full border border-[#7b4c31] bg-[#fff7ed] shadow-cookie">
            <Cookie className="size-6 text-[#8d5634]" />
          </span>
          <span className="min-w-0">
            <span className="font-chewy block truncate text-3xl leading-none text-[#fff7ed]">{t("appName")}</span>
            <span className="block truncate text-xs font-semibold uppercase tracking-wide text-[#f2c894]">{t("wordSearchCafe")}</span>
          </span>
        </Link>
      </div>
    </header>
  );
}

function AuthGate() {
  return (
    <section className="grid min-h-[70dvh] content-center gap-5">
      <div className="hero-band">
        <div>
          <p className="eyebrow">Fresh puzzle, warm cookie energy</p>
          <h1 className="font-chewy text-5xl leading-none sm:text-7xl">Cari Mende?</h1>
          <p className="mt-4 max-w-2xl text-lg text-[var(--muted)]">
            Register or login to start finding funny little words across cozy cafe-themed grids.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link className="button" href="/register">
            Register
          </Link>
          <Link className="button button-ghost" href="/login">
            Login
          </Link>
        </div>
      </div>
    </section>
  );
}

function LoginPage() {
  const { login } = useStore();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <AuthForm
      title="Welcome back"
      subtitle="Demo account is ready if you want to jump straight in."
      footer={<Link href="/register">Need an account? Register</Link>}
      onSubmit={async () => {
        if (await login(email, password)) router.push("/");
      }}
    >
      <Field label="Email" placeholder="you@example.com" value={email} setValue={setEmail} type="email" />
      <Field label="Password" placeholder="Enter your password" value={password} setValue={setPassword} type="password" />
      <button className="button w-full" type="submit">
        Login
      </button>
    </AuthForm>
  );
}

function RegisterPage() {
  const { register } = useStore();
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  return (
    <AuthForm
      title="Create your player"
      subtitle="Your username becomes your DiceBear avatar seed."
      footer={<Link href="/login">Already registered? Login</Link>}
      onSubmit={async () => {
        if (await register({ username, email, password, confirmPassword })) router.push("/");
      }}
    >
      <Field label="Username" placeholder="Choose a fun username" value={username} setValue={setUsername} />
      <Field label="Email" placeholder="you@example.com" value={email} setValue={setEmail} type="email" />
      <Field label="Password" placeholder="Create a password" value={password} setValue={setPassword} type="password" />
      <Field label="Confirm password" placeholder="Repeat your password" value={confirmPassword} setValue={setConfirmPassword} type="password" />
      <button className="button w-full" type="submit">
        Register
      </button>
    </AuthForm>
  );
}

function AuthForm({
  title,
  subtitle,
  footer,
  onSubmit,
  children,
}: {
  title: string;
  subtitle: string;
  footer: ReactNode;
  onSubmit: () => void | Promise<void>;
  children: ReactNode;
}) {
  return (
    <form
      className="mx-auto grid w-full max-w-md gap-4 rounded-[8px] border border-[var(--border)] bg-[var(--card)] p-5 shadow-cookie"
      onSubmit={(event) => {
        event.preventDefault();
        void onSubmit();
      }}
    >
      <div>
        <h1 className="font-chewy text-4xl">{title}</h1>
        <p className="text-[var(--muted)]">{subtitle}</p>
      </div>
      {children}
      <div className="text-center text-sm font-semibold text-[var(--primary)]">{footer}</div>
    </form>
  );
}

function Field({
  label,
  placeholder,
  value,
  setValue,
  type = "text",
}: {
  label: string;
  placeholder: string;
  value: string;
  setValue: (value: string) => void;
  type?: string;
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";

  return (
    <label className="grid gap-2 text-sm font-bold">
      {label}
      <span className={isPassword ? "password-field" : ""}>
        <input
          className="input"
          type={isPassword && showPassword ? "text" : type}
          placeholder={placeholder}
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
        {isPassword && (
          <button
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="password-toggle"
            type="button"
            onClick={() => setShowPassword((current) => !current)}
          >
            {showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
          </button>
        )}
      </span>
    </label>
  );
}

function HomePage() {
  const { currentUser, stats } = useStore();
  const t = useTranslations();
  if (!currentUser) return null;

  return (
    <div className="grid gap-5">
      <section className="hero-band">
        <div className="flex items-center gap-4">
          <div>
            <p className="eyebrow">Welcome, {currentUser.username}</p>
            <h1 className="font-chewy text-5xl leading-none">Ready to cari?</h1>
            <p className="mt-2 text-[var(--muted)]">Warm up your eyes and hunt the hidden words.</p>
          </div>
        </div>
        <Link className="button" href="/theme">
          <Play className="size-5" /> {t("play")}
        </Link>
      </section>

      <StatsGrid />

      <section className="grid gap-3 rounded-[8px] border border-[var(--border)] bg-[var(--card)] p-4">
        <div className="flex items-center justify-between">
          <h2 className="section-title">Recent achievement</h2>
          <Award className="text-[var(--primary)]" />
        </div>
        <p className="text-lg font-bold">
          {stats.unlocked.at(-1)
            ? achievements.find((item) => item.id === stats.unlocked.at(-1))?.title
            : "No achievement yet. First win is waiting."}
        </p>
      </section>
    </div>
  );
}

function ThemePage() {
  const router = useRouter();
  return (
    <SelectionPage title="Select theme" subtitle="All themes are unlocked. Pick your flavor.">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {themes.map((theme) => {
          const Icon = iconMap[theme.icon as keyof typeof iconMap];
          return (
            <button
              key={theme.key}
              className="choice-card"
              onClick={() => {
                saveSelection({ theme: theme.key });
                router.push("/language");
              }}
            >
              <Icon className="size-7 text-[var(--primary)]" />
              <span className="font-chewy text-3xl">{theme.label}</span>
              <span className="text-sm text-[var(--muted)]">{theme.tone}</span>
            </button>
          );
        })}
      </div>
    </SelectionPage>
  );
}

function LanguagePage() {
  const router = useRouter();
  return (
    <SelectionPage title="Select language" subtitle="Words follow the selected language.">
      <div className="grid gap-3 sm:grid-cols-2">
        {(["en", "ms"] as Language[]).map((language) => (
          <button
            key={language}
            className="choice-card"
            onClick={() => {
              saveSelection({ language });
              router.push("/difficulty");
            }}
          >
            <Languages className="size-7 text-[var(--primary)]" />
            <span className="font-chewy text-3xl">{labelForLanguage(language)}</span>
            <span className="text-sm text-[var(--muted)]">{language === "en" ? "Default language" : "Bahasa kedua"}</span>
          </button>
        ))}
      </div>
    </SelectionPage>
  );
}

function DifficultyPage() {
  const router = useRouter();
  return (
    <SelectionPage title="Select difficulty" subtitle="Bigger grids bring bigger scores.">
      <div className="grid gap-3 md:grid-cols-3">
        {difficulties.map((difficulty) => (
          <button
            key={difficulty.key}
            className="choice-card"
            onClick={() => {
              saveSelection({ difficulty: difficulty.key });
              router.push("/play");
            }}
          >
            <Gauge className="size-7 text-[var(--primary)]" />
            <span className="font-chewy text-3xl">{difficulty.label}</span>
            <span className="text-sm text-[var(--muted)]">
              {difficulty.grid} x {difficulty.grid}, {difficulty.words} words
            </span>
          </button>
        ))}
      </div>
    </SelectionPage>
  );
}

function SelectionPage({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="grid gap-5">
      <Link className="inline-flex items-center gap-2 text-sm font-bold text-[var(--primary)]" href="/">
        <ChevronLeft className="size-4" /> Home
      </Link>
      <div>
        <h1 className="font-chewy text-5xl">{title}</h1>
        <p className="text-[var(--muted)]">{subtitle}</p>
      </div>
      {children}
    </div>
  );
}

function PlayPage() {
  const router = useRouter();
  const { data, saveGame } = useStore();
  const [selection, setSelection] = useState(() => readSelection());
  const [puzzle, setPuzzle] = useState<Puzzle>(() =>
    generatePuzzle(selection.theme, selection.language, selection.difficulty, `${Date.now()}`),
  );
  const [puzzleLoading, setPuzzleLoading] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [found, setFound] = useState<string[]>([]);
  const [dragging, setDragging] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [finalResult, setFinalResult] = useState<{ seconds: number; score: number } | null>(null);
  const [confirmRestart, setConfirmRestart] = useState(false);
  const savedGameRef = useRef(false);

  const buildPuzzle = useCallback(async (nextSelection = selection) => {
    setPuzzleLoading(true);
    try {
      const response = await fetch("/api/generate-words", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme: nextSelection.theme, language: nextSelection.language }),
      });
      const result = (await response.json()) as { words?: string[] };
      setPuzzle(
        generatePuzzle(
          nextSelection.theme,
          nextSelection.language,
          nextSelection.difficulty,
          `${Date.now()}-${Math.random()}`,
          result.words,
        ),
      );
    } catch {
      setPuzzle(generatePuzzle(nextSelection.theme, nextSelection.language, nextSelection.difficulty, `${Date.now()}-${Math.random()}`));
    } finally {
      setPuzzleLoading(false);
    }
  }, [selection]);

  useEffect(() => {
    const id = window.setTimeout(() => void buildPuzzle(selection), 0);
    return () => window.clearTimeout(id);
  }, [buildPuzzle, selection]);

  useEffect(() => {
    if (finalResult) return;
    const timer = window.setInterval(() => setSeconds((current) => current + 1), 1000);
    return () => window.clearInterval(timer);
  }, [finalResult]);

  const complete = found.length === puzzle.words.length && puzzle.words.length > 0;
  const liveScore = calculateScore(selection.difficulty, puzzle.words.length, seconds);
  const displaySeconds = finalResult?.seconds ?? seconds;
  const displayScore = finalResult?.score ?? liveScore;

  useEffect(() => {
    if (!complete || savedGameRef.current) return;
    savedGameRef.current = true;
    const lockedScore = calculateScore(selection.difficulty, puzzle.words.length, seconds);
    setFinalResult({ seconds, score: lockedScore });
    saveGame({ ...selection, score: lockedScore, completionTime: seconds });
  }, [complete, puzzle.words.length, saveGame, seconds, selection]);

  function addCell(id: string) {
    setSelected((current) => {
      if (current.includes(id)) return current;
      const next = [...current, id];
      return isStraightSelection(next) ? next : current;
    });
  }

  function cellFromPoint(clientX: number, clientY: number) {
    const element = document.elementFromPoint(clientX, clientY);
    const cell = element?.closest<HTMLButtonElement>("[data-cell-id]");
    return cell?.dataset.cellId;
  }

  function finishSelection() {
    const match = puzzle.words.find((item) => {
      if (found.includes(item.word)) return false;
      const forward = item.cells.join("|");
      const backward = [...item.cells].reverse().join("|");
      const chosen = selected.join("|");
      return chosen === forward || chosen === backward;
    });
    if (match) {
      playFoundTone(data.settings.sound);
      setFound((current) => [...current, match.word]);
    }
    setSelected([]);
    setDragging(false);
  }

  function restartPuzzle() {
    const fresh = { ...selection };
    setSelection(fresh);
    void buildPuzzle(fresh);
    setSeconds(0);
    setFound([]);
    setSelected([]);
    setFinalResult(null);
    savedGameRef.current = false;
  }

  function requestRestart() {
    if (seconds > 0 || found.length > 0) {
      setConfirmRestart(true);
      return;
    }
    restartPuzzle();
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
      <section className="grid gap-4">
        <div className="rounded-[8px] border border-[var(--border)] bg-[var(--card)] p-4">
          <div className="game-status-header">
            <div>
              <p className="eyebrow">
                {labelForTheme(selection.theme)} / {labelForLanguage(selection.language)} / {labelForDifficulty(selection.difficulty)}
              </p>
              <h1 className="font-chewy text-4xl">Find the words</h1>
            </div>
            <div className="game-status-badges">
              <TimerBadge label="Time" value={formatTime(displaySeconds)} />
              <TimerBadge label="Score" value={String(displayScore)} />
            </div>
          </div>
        </div>

        {puzzleLoading ? (
          <div className="puzzle-loading">Generating word search...</div>
        ) : (
          <div
            className="puzzle-grid"
            style={{ gridTemplateColumns: `repeat(${puzzle.size}, minmax(0, 1fr))` }}
            onPointerMove={(event) => {
              if (!dragging) return;
              const id = cellFromPoint(event.clientX, event.clientY);
              if (id) addCell(id);
            }}
            onPointerUp={finishSelection}
            onPointerCancel={finishSelection}
            onPointerLeave={() => dragging && finishSelection()}
          >
            {puzzle.grid.flat().map((cell) => {
              const id = cellId(cell.row, cell.col);
              const isFound = puzzle.words.some((word) => found.includes(word.word) && word.cells.includes(id));
              const isSelected = selected.includes(id);
              return (
                <button
                  key={id}
                  data-cell-id={id}
                  className={`letter-cell ${isFound ? "found" : ""} ${isSelected ? "selected" : ""}`}
                  onPointerDown={(event) => {
                    event.preventDefault();
                    setDragging(true);
                    setSelected([id]);
                  }}
                >
                  {cell.letter}
                </button>
              );
            })}
          </div>
        )}
      </section>

      <aside className="grid content-start gap-4">
        <div className="game-panel-controls">
          <button className="game-control-button" type="button" onClick={() => router.push("/theme")}>
            <ChevronLeft className="size-4" />
            <span>Back</span>
          </button>
          <button className="game-control-button" type="button" onClick={requestRestart}>
            <RotateCcw className="size-4" />
            <span>Restart</span>
          </button>
        </div>
        <div className="rounded-[8px] border border-[var(--border)] bg-[var(--card)] p-4">
          <h2 className="section-title">Words</h2>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {puzzle.words.map((item) => (
              <span key={item.word} className={`word-pill ${found.includes(item.word) ? "done" : ""}`}>
                {found.includes(item.word) && <Check className="size-4" />}
                {item.word}
              </span>
            ))}
          </div>
        </div>
      </aside>
      <AnimatePresence>
        {complete && (
          <CompletionModal
            score={displayScore}
            seconds={displaySeconds}
            onNext={() => {
              saveSelection(selection);
              restartPuzzle();
            }}
            onBack={() => router.push("/theme")}
          />
        )}
      </AnimatePresence>
      {confirmRestart && (
        <ConfirmDialog
          title="Restart puzzle?"
          message="Your current time and found words will reset."
          cancelLabel="Cancel"
          confirmLabel="Restart"
          onCancel={() => setConfirmRestart(false)}
          onConfirm={() => {
            setConfirmRestart(false);
            restartPuzzle();
          }}
        />
      )}
    </div>
  );
}

function playFoundTone(enabled: boolean) {
  if (!enabled || typeof window === "undefined") return;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  const context = new AudioContext();
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.frequency.value = 560;
  gain.gain.value = 0.045;
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start();
  oscillator.stop(context.currentTime + 0.09);
}

function CompletionModal({
  score,
  seconds,
  onNext,
  onBack,
}: {
  score: number;
  seconds: number;
  onNext: () => void;
  onBack: () => void;
}) {
  return (
    <motion.div className="completion-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div
        className="completion-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="completion-title"
        initial={{ y: "110%", opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: "110%", opacity: 0 }}
        transition={{ type: "spring", damping: 24, stiffness: 260 }}
      >
        <h2 id="completion-title" className="font-chewy text-4xl">
          Complete!
        </h2>
        <p className="font-bold">
          Score {score} in {formatTime(seconds)}.
        </p>
        <div className="mt-4 grid gap-2">
          <button className="button w-full" onClick={onNext}>
            Next word search
          </button>
          <button className="completion-secondary-button" onClick={onBack}>
            Back to selection
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function TimerBadge({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[8px] border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-center">
      <div className="text-xs font-bold uppercase text-[var(--muted)]">{label}</div>
      <div className="font-chewy text-2xl">{value}</div>
    </div>
  );
}

function LeaderboardPage() {
  const { data } = useStore();
  const [theme, setTheme] = useState<"all" | ThemeKey>("all");
  const [difficulty, setDifficulty] = useState<"all" | Difficulty>("all");
  const rows = data.scores
    .filter((item) => theme === "all" || item.theme === theme)
    .filter((item) => difficulty === "all" || item.difficulty === difficulty)
    .sort((a, b) => b.score - a.score);

  return (
    <ListPage title="Leaderboard" icon={<Crown />}>
      <div className="toolbar">
        <select className="input" value={theme} onChange={(event) => setTheme(event.target.value as "all" | ThemeKey)}>
          <option value="all">All themes</option>
          {themes.map((item) => (
            <option key={item.key} value={item.key}>{item.label}</option>
          ))}
        </select>
        <select className="input" value={difficulty} onChange={(event) => setDifficulty(event.target.value as "all" | Difficulty)}>
          <option value="all">All difficulties</option>
          {difficulties.map((item) => (
            <option key={item.key} value={item.key}>{item.label}</option>
          ))}
        </select>
      </div>
      <Records rows={rows} leaderboard />
    </ListPage>
  );
}

function HistoryPage() {
  const { data, currentUser } = useStore();
  const rows = data.history.filter((item) => item.userId === currentUser?.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return (
    <ListPage title="History" icon={<History />}>
      <Records rows={rows} />
    </ListPage>
  );
}

function Records({ rows, leaderboard = false }: { rows: ReturnType<typeof useStore>["data"]["scores"]; leaderboard?: boolean }) {
  if (!rows.length) {
    return <div className="empty-state">No games yet. Your next score goes here.</div>;
  }
  return (
    <div className="grid gap-2">
      {rows.map((row, index) => (
        <div key={row.id} className="record-row">
          <div className="grid size-10 place-items-center rounded-full bg-[var(--accent)] font-bold text-[var(--text)]">
            {leaderboard ? index + 1 : <Medal className="size-5" />}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate font-bold">{leaderboard ? row.username : labelForTheme(row.theme)}</p>
            <p className="text-sm text-[var(--muted)]">
              {labelForTheme(row.theme)} / {labelForLanguage(row.language)} / {labelForDifficulty(row.difficulty)}
            </p>
          </div>
          <div className="text-right">
            <p className="font-chewy text-2xl">{row.score}</p>
            <p className="text-sm text-[var(--muted)]">{formatTime(row.completionTime)}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function ProfilePage() {
  const { currentUser, logout, stats } = useStore();
  const router = useRouter();
  const t = useTranslations();
  const [confirmLogout, setConfirmLogout] = useState(false);
  if (!currentUser) return null;

  return (
    <div className="grid gap-5">
      <section className="profile-card">
        <div className="profile-head">
          <Image
            alt=""
            className="size-24 rounded-full border-4 border-[var(--accent)] bg-white"
            src={avatarUrl(currentUser.avatarSeed)}
            width={96}
            height={96}
            unoptimized
          />
          <div className="profile-copy">
            <h1>{currentUser.username}</h1>
            <p>{currentUser.email}</p>
          </div>
        </div>
      </section>
      <section className="profile-action-dock" aria-label="Profile actions">
        <Link className="profile-action-button" href="/profile/settings" aria-label={t("settings")} title={t("settings")}>
          <Settings />
          <span>{t("settings")}</span>
        </Link>
        <button
          className="profile-action-button"
          aria-label={t("logout")}
          title={t("logout")}
          onClick={() => {
            setConfirmLogout(true);
          }}
        >
          <LogOut />
          <span>{t("logout")}</span>
        </button>
      </section>
      <StatsGrid />
      <section className="rounded-[8px] border border-[var(--border)] bg-[var(--card)] p-4">
        <h2 className="section-title">Achievements</h2>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {achievements.map((item) => (
            <div key={item.id} className={`achievement ${stats.unlocked.includes(item.id) ? "unlocked" : ""}`}>
              <Award className="size-5" />
              <span>{item.title}</span>
            </div>
          ))}
        </div>
      </section>
      {confirmLogout && (
        <ConfirmDialog
          title={t("confirmLogout")}
          message={t("logoutQuestion")}
          cancelLabel={t("cancel")}
          confirmLabel={t("logout")}
          onCancel={() => setConfirmLogout(false)}
          onConfirm={() => {
            logout();
            router.push("/login");
          }}
        />
      )}
    </div>
  );
}

function SettingsPage() {
  const { currentUser, data, updateProfile, updateSettings } = useStore();
  const t = useTranslations();
  const [username, setUsername] = useState(currentUser?.username ?? "");
  const [avatarSeed, setAvatarSeed] = useState(currentUser?.avatarSeed ?? "");

  return (
    <ListPage title={t("settings")} icon={<Settings />}>
      <Link className="back-link" href="/profile">
        <ChevronLeft className="size-4" />
        {t("backToProfile")}
      </Link>
      {currentUser && (
        <SettingGroup title={t("account")}>
          <form
            className="account-form"
            onSubmit={(event) => {
              event.preventDefault();
              updateProfile({ username, avatarSeed });
            }}
          >
            <div className="account-preview">
              <Image
                alt=""
                className="size-20 rounded-full border-4 border-[var(--accent)] bg-white"
                src={avatarUrl(avatarSeed || username)}
                width={80}
                height={80}
                unoptimized
              />
            </div>
            <label className="grid gap-2 text-sm font-bold">
              {t("username")}
              <input
                className="input"
                placeholder="Your display username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
              />
            </label>
            <label className="grid gap-2 text-sm font-bold">
              {t("avatarSeed")}
              <input
                className="input"
                placeholder="Try your name, nickname, or favorite word"
                value={avatarSeed}
                onChange={(event) => setAvatarSeed(event.target.value)}
              />
            </label>
            <label className="grid gap-2 text-sm font-bold">
              {t("email")}
              <input
                className="input disabled-input"
                placeholder="Email address"
                value={currentUser.email}
                disabled
                aria-describedby="email-locked"
              />
              <span id="email-locked" className="field-note">
                {t("emailLocked")}
              </span>
            </label>
            <button className="button account-save" type="submit">
              {t("saveProfile")}
            </button>
          </form>
        </SettingGroup>
      )}
      <SettingGroup title={t("appearance")}>
        {(["light", "dark", "system"] as const).map((mode) => (
          <button key={mode} className={`segmented ${data.settings.appearance === mode ? "active" : ""}`} onClick={() => updateSettings({ appearance: mode })}>
            {mode === "light" && <Sun className="size-4" />}
            {mode === "dark" && <Moon className="size-4" />}
            {mode === "system" && <Settings className="size-4" />}
            {t(mode)}
          </button>
        ))}
      </SettingGroup>
      <SettingGroup title={t("language")}>
        {(["en", "ms"] as Language[]).map((language) => (
          <button key={language} className={`segmented ${data.settings.language === language ? "active" : ""}`} onClick={() => updateSettings({ language })}>
            <Languages className="size-4" />
            {labelForLanguage(language)}
          </button>
        ))}
      </SettingGroup>
      <SettingGroup title={t("soundEffect")}>
        <button className={`segmented ${data.settings.sound ? "active" : ""}`} onClick={() => updateSettings({ sound: !data.settings.sound })}>
          {data.settings.sound ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
          {data.settings.sound ? t("on") : t("off")}
        </button>
      </SettingGroup>
    </ListPage>
  );
}

function ConfirmDialog({
  title,
  message,
  cancelLabel,
  confirmLabel,
  onCancel,
  onConfirm,
}: {
  title: string;
  message: string;
  cancelLabel: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="confirm-overlay" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
      <motion.div className="confirm-dialog" initial={{ opacity: 0, scale: 0.96, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }}>
        <h2 id="confirm-title" className="section-title">
          {title}
        </h2>
        <p>{message}</p>
        <div className="confirm-actions">
          <button className="button button-ghost" type="button" onClick={onCancel}>
            {cancelLabel}
          </button>
          <button className="button" type="button" onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function SettingGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-[8px] border border-[var(--border)] bg-[var(--card)] p-4">
      <h2 className="section-title mb-3">{title}</h2>
      <div className="flex flex-wrap gap-2">{children}</div>
    </section>
  );
}

function ListPage({ title, icon, children }: { title: string; icon: ReactNode; children: ReactNode }) {
  return (
    <div className="grid gap-4">
      <div className="flex items-center gap-3">
        <span className="grid size-11 place-items-center rounded-[8px] bg-[var(--card)] text-[var(--primary)]">{icon}</span>
        <h1 className="font-chewy text-5xl">{title}</h1>
      </div>
      {children}
    </div>
  );
}

function StatsGrid() {
  const { stats } = useStore();
  const items = [
    ["Total games", stats.totalGames],
    ["Best score", stats.bestScore],
    ["Average time", formatTime(stats.averageTime)],
    ["Favorite theme", stats.favoriteTheme === "None yet" ? "None yet" : labelForTheme(stats.favoriteTheme as ThemeKey)],
    ["Hard wins", stats.hardGames],
    ["Current rank", stats.currentRank ? `#${stats.currentRank}` : "-"],
  ];

  return (
    <section className="grid grid-cols-2 gap-3 lg:grid-cols-3">
      {items.map(([label, value]) => (
        <div key={label} className="stat-tile">
          <span>{label}</span>
          <strong>{value}</strong>
        </div>
      ))}
    </section>
  );
}

function BottomNav() {
  const pathname = usePathname();
  const t = useTranslations();
  const items = [
    ["/", t("home"), Home],
    ["/leaderboard", t("leaderboard"), Trophy],
    ["/history", t("history"), History],
    ["/profile", t("profile"), User],
  ] as const;

  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-[var(--border)] bg-[var(--card)]/95 px-3 py-2 backdrop-blur">
      <div className="mx-auto grid max-w-md grid-cols-4 gap-1">
        {items.map(([href, label, Icon]) => (
          <Link key={href} aria-label={label} title={label} className={`nav-item ${pathname === href ? "active" : ""}`} href={href}>
            <Icon className="size-6" aria-hidden />
          </Link>
        ))}
      </div>
    </nav>
  );
}

function readSelection() {
  if (typeof window === "undefined") return { theme: "food" as ThemeKey, language: "en" as Language, difficulty: "easy" as Difficulty };
  const saved = window.localStorage.getItem("cari-mende-selection");
  if (!saved) return { theme: "food" as ThemeKey, language: "en" as Language, difficulty: "easy" as Difficulty };
  return JSON.parse(saved) as { theme: ThemeKey; language: Language; difficulty: Difficulty };
}

function saveSelection(selection: Partial<{ theme: ThemeKey; language: Language; difficulty: Difficulty }>) {
  const current = readSelection();
  window.localStorage.setItem("cari-mende-selection", JSON.stringify({ ...current, ...selection }));
}

function avatarUrl(seed: string) {
  return `https://api.dicebear.com/9.x/thumbs/svg?seed=${encodeURIComponent(seed)}&backgroundColor=f2c894,ffe0b8,d9a66a`;
}
