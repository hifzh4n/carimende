import { difficulties, dictionary, type Difficulty, type Language, type ThemeKey } from "./game-data";

export type Cell = {
  row: number;
  col: number;
  letter: string;
};

export type PlacedWord = {
  word: string;
  cells: string[];
};

export type Puzzle = {
  grid: Cell[][];
  words: PlacedWord[];
  size: number;
};

const alphabet: Record<Language, string> = {
  en: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  ms: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
};

const directions = [
  [0, 1],
  [1, 0],
  [1, 1],
  [-1, 1],
  [0, -1],
  [-1, 0],
  [-1, -1],
  [1, -1],
] as const;

function seededRandom(seed: string) {
  let value = 0;
  for (let index = 0; index < seed.length; index += 1) {
    value = (value << 5) - value + seed.charCodeAt(index);
    value |= 0;
  }
  return () => {
    value = (value * 1664525 + 1013904223) | 0;
    return ((value >>> 0) % 10000) / 10000;
  };
}

function cleanWord(word: string) {
  return word
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z]/gi, "")
    .toUpperCase();
}

export function cleanPuzzleWord(word: string) {
  return cleanWord(word);
}

export function getWords(theme: ThemeKey, language: Language, difficulty: Difficulty, sourceWords = dictionary[theme][language]) {
  const config = difficulties.find((item) => item.key === difficulty) ?? difficulties[0];
  return sourceWords
    .map(cleanWord)
    .filter((word) => word.length > 1 && word.length <= config.grid)
    .sort((a, b) => {
      if (difficulty === "easy") return a.length - b.length;
      if (difficulty === "hard") return b.length - a.length;
      return Math.abs(a.length - 5) - Math.abs(b.length - 5);
    })
    .slice(0, config.words);
}

export function generatePuzzle(
  theme: ThemeKey,
  language: Language,
  difficulty: Difficulty,
  seed = `${theme}-${language}-${difficulty}`,
  sourceWords?: string[],
): Puzzle {
  const config = difficulties.find((item) => item.key === difficulty) ?? difficulties[0];
  const random = seededRandom(seed);
  const grid = Array.from({ length: config.grid }, () => Array.from<string>({ length: config.grid }).fill(""));
  const placed: PlacedWord[] = [];

  const words = getWords(theme, language, difficulty, sourceWords);

  for (const word of words) {
    let done = false;
    for (let attempt = 0; attempt < 140 && !done; attempt += 1) {
      const [rowStep, colStep] = directions[Math.floor(random() * directions.length)];
      const row = Math.floor(random() * config.grid);
      const col = Math.floor(random() * config.grid);
      const endRow = row + rowStep * (word.length - 1);
      const endCol = col + colStep * (word.length - 1);

      if (endRow < 0 || endRow >= config.grid || endCol < 0 || endCol >= config.grid) {
        continue;
      }

      const cells = Array.from({ length: word.length }, (_, index) => ({
        row: row + rowStep * index,
        col: col + colStep * index,
        letter: word[index],
      }));

      if (cells.every((cell) => grid[cell.row][cell.col] === "" || grid[cell.row][cell.col] === cell.letter)) {
        cells.forEach((cell) => {
          grid[cell.row][cell.col] = cell.letter;
        });
        placed.push({ word, cells: cells.map((cell) => cellId(cell.row, cell.col)) });
        done = true;
      }
    }
  }

  const letters = alphabet[language];
  const filled = grid.map((row, rowIndex) =>
    row.map((letter, colIndex) => ({
      row: rowIndex,
      col: colIndex,
      letter: letter || letters[Math.floor(random() * letters.length)],
    })),
  );

  return { grid: filled, words: placed, size: config.grid };
}

export function cellId(row: number, col: number) {
  return `${row}:${col}`;
}

export function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60).toString().padStart(2, "0");
  const rest = (seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${rest}`;
}

export function calculateScore(difficulty: Difficulty, wordCount: number, seconds: number) {
  const config = difficulties.find((item) => item.key === difficulty) ?? difficulties[0];
  const timePenalty = Math.max(0.28, 1 - seconds / 600);
  return Math.round(wordCount * config.bonus * timePenalty);
}

export function isStraightSelection(ids: string[]) {
  if (ids.length < 2) return true;
  const points = ids.map((id) => id.split(":").map(Number));
  const rowStep = Math.sign(points[1][0] - points[0][0]);
  const colStep = Math.sign(points[1][1] - points[0][1]);

  return points.every(([row, col], index) => {
    if (index === 0) return true;
    return row === points[0][0] + rowStep * index && col === points[0][1] + colStep * index;
  });
}
