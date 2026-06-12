import { NextResponse } from "next/server";
import { dictionary, type Language, type ThemeKey } from "@/lib/game-data";

const memoryCache = new Map<string, { words: string[]; createdAt: string }>();

export async function POST(request: Request) {
  const body = (await request.json()) as { theme?: ThemeKey; language?: Language };
  const theme = body.theme ?? "food";
  const language = body.language ?? "en";
  const fallback = dictionary[theme]?.[language] ?? dictionary.food.en;
  const cacheKey = `${theme}_${language}`;
  const apiKey = process.env.GEMINI_API_KEY;
  const cached = memoryCache.get(cacheKey);

  if (cached) {
    return NextResponse.json({
      source: "cache",
      cacheKey,
      words: cached.words,
      createdAt: cached.createdAt,
    });
  }

  if (!apiKey) {
    memoryCache.set(cacheKey, { words: fallback, createdAt: new Date().toISOString() });
    return NextResponse.json({
      source: "fallback",
      cacheKey,
      words: fallback,
    });
  }

  const prompt = [
    "Return only JSON with a words array.",
    "Generate 12 family-friendly single words for a word search game.",
    "No profanity, politics, adult, sensitive, or unsafe content.",
    `Theme: ${theme}. Language: ${language === "ms" ? "Bahasa Melayu" : "English"}.`,
  ].join(" ");

  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: "application/json" },
    }),
  });

  if (!response.ok) {
    memoryCache.set(cacheKey, { words: fallback, createdAt: new Date().toISOString() });
    return NextResponse.json({ source: "fallback", cacheKey, words: fallback });
  }

  const result = await response.json();
  const text = result.candidates?.[0]?.content?.parts?.[0]?.text;
  let words = fallback;
  try {
    const parsed = text ? JSON.parse(text) : { words: fallback };
    words = Array.isArray(parsed.words) ? parsed.words.slice(0, 12) : fallback;
  } catch {
    words = fallback;
  }
  const createdAt = new Date().toISOString();
  memoryCache.set(cacheKey, { words, createdAt });

  return NextResponse.json({
    source: "gemini",
    cacheKey,
    words,
    createdAt,
  });
}
