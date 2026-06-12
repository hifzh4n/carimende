export type Language = "en" | "ms";
export type Difficulty = "easy" | "medium" | "hard";
export type ThemeKey =
  | "food"
  | "animals"
  | "sports"
  | "countries"
  | "school"
  | "technology"
  | "nature"
  | "jobs"
  | "vehicles"
  | "random";

export type GameTheme = {
  key: ThemeKey;
  label: string;
  icon: string;
  tone: string;
};

export type DifficultyConfig = {
  key: Difficulty;
  label: string;
  grid: number;
  words: number;
  bonus: number;
};

export const themes: GameTheme[] = [
  { key: "food", label: "Food", icon: "Cookie", tone: "Snack attack" },
  { key: "animals", label: "Animals", icon: "Rabbit", tone: "Wild giggles" },
  { key: "sports", label: "Sports", icon: "Trophy", tone: "Fast feet" },
  { key: "countries", label: "Countries", icon: "Globe2", tone: "Tiny trips" },
  { key: "school", label: "School", icon: "BookOpen", tone: "Class chaos" },
  { key: "technology", label: "Technology", icon: "Cpu", tone: "Button magic" },
  { key: "nature", label: "Nature", icon: "Leaf", tone: "Fresh air" },
  { key: "jobs", label: "Jobs", icon: "BriefcaseBusiness", tone: "Work mode" },
  { key: "vehicles", label: "Vehicles", icon: "Car", tone: "Zoom zoom" },
  { key: "random", label: "Random Fun", icon: "Sparkles", tone: "Surprise me" },
];

export const difficulties: DifficultyConfig[] = [
  { key: "easy", label: "Easy", grid: 6, words: 5, bonus: 100 },
  { key: "medium", label: "Medium", grid: 8, words: 8, bonus: 250 },
  { key: "hard", label: "Hard", grid: 10, words: 12, bonus: 500 },
];

export const dictionary: Record<ThemeKey, Record<Language, string[]>> = {
  food: {
    en: ["cake", "rice", "toast", "soup", "milk", "bread", "honey", "banana", "cookie", "noodle", "pancake", "muffin"],
    ms: ["nasi", "roti", "susu", "sup", "kek", "madu", "pisang", "biskut", "mi", "karipap", "ikan", "buah"],
  },
  animals: {
    en: ["cat", "dog", "duck", "goat", "horse", "rabbit", "tiger", "panda", "monkey", "zebra", "dolphin", "eagle"],
    ms: ["kucing", "anjing", "itik", "kuda", "arnab", "harimau", "panda", "monyet", "zebra", "helang", "ikan", "gajah"],
  },
  sports: {
    en: ["ball", "run", "swim", "goal", "tennis", "soccer", "hockey", "karate", "cycling", "cricket", "badminton", "skate"],
    ms: ["bola", "lari", "renang", "gol", "tenis", "hoki", "karate", "basikal", "kriket", "badminton", "skate", "sukan"],
  },
  countries: {
    en: ["peru", "japan", "india", "canada", "brazil", "malaysia", "france", "egypt", "spain", "mexico", "kenya", "italy"],
    ms: ["peru", "jepun", "india", "kanada", "brazil", "malaysia", "perancis", "mesir", "sepanyol", "mexico", "kenya", "itali"],
  },
  school: {
    en: ["pen", "book", "desk", "class", "teacher", "pencil", "paper", "lesson", "library", "science", "math", "recess"],
    ms: ["pen", "buku", "meja", "kelas", "guru", "pensel", "kertas", "pelajaran", "sains", "matematik", "rehat", "sekolah"],
  },
  technology: {
    en: ["app", "code", "robot", "tablet", "laptop", "screen", "camera", "button", "cloud", "pixel", "server", "binary"],
    ms: ["aplikasi", "kod", "robot", "tablet", "komputer", "skrin", "kamera", "butang", "awan", "piksel", "server", "data"],
  },
  nature: {
    en: ["tree", "rain", "sun", "river", "flower", "forest", "cloud", "island", "ocean", "garden", "planet", "breeze"],
    ms: ["pokok", "hujan", "matahari", "sungai", "bunga", "hutan", "awan", "pulau", "laut", "taman", "planet", "angin"],
  },
  jobs: {
    en: ["chef", "pilot", "nurse", "artist", "teacher", "driver", "doctor", "farmer", "builder", "writer", "barista", "tailor"],
    ms: ["tukangmasak", "juruterbang", "jururawat", "artis", "guru", "pemandu", "doktor", "petani", "pembina", "penulis", "barista", "tukangjahit"],
  },
  vehicles: {
    en: ["car", "bus", "train", "boat", "plane", "truck", "bicycle", "scooter", "rocket", "taxi", "van", "tram"],
    ms: ["kereta", "bas", "tren", "bot", "kapal", "lori", "basikal", "skuter", "roket", "teksi", "van", "tram"],
  },
  random: {
    en: ["smile", "magic", "party", "bubble", "candle", "puzzle", "coffee", "cookie", "giggle", "rainbow", "castle", "music"],
    ms: ["senyum", "ajaib", "parti", "buih", "lilin", "teka", "kopi", "biskut", "ketawa", "pelangi", "istana", "muzik"],
  },
};

export const translations = {
  en: {
    appName: "Cari Mende?",
    play: "Play",
    home: "Home",
    leaderboard: "Leaderboard",
    history: "History",
    profile: "Profile",
    settings: "Settings",
    logout: "Logout",
    login: "Login",
    register: "Register",
    email: "Email",
    password: "Password",
    username: "Username",
    confirmPassword: "Confirm password",
    language: "Language",
    difficulty: "Difficulty",
    theme: "Theme",
  },
  ms: {
    appName: "Cari Mende?",
    play: "Main",
    home: "Laman",
    leaderboard: "Carta",
    history: "Sejarah",
    profile: "Profil",
    settings: "Tetapan",
    logout: "Log Keluar",
    login: "Log Masuk",
    register: "Daftar",
    email: "E-mel",
    password: "Kata Laluan",
    username: "Nama Pengguna",
    confirmPassword: "Sahkan kata laluan",
    language: "Bahasa",
    difficulty: "Kesukaran",
    theme: "Tema",
  },
};

export const achievements = [
  { id: "first-victory", title: "First Victory", target: 1 },
  { id: "ten-games", title: "Complete 10 Games", target: 10 },
  { id: "fifty-games", title: "Complete 50 Games", target: 50 },
  { id: "hundred-games", title: "Complete 100 Games", target: 100 },
  { id: "under-minute", title: "Finish Under 1 Minute", target: 1 },
  { id: "under-thirty", title: "Finish Under 30 Seconds", target: 1 },
  { id: "hard-mode", title: "Complete Hard Mode", target: 1 },
  { id: "all-themes", title: "Complete All Themes", target: themes.length },
  { id: "seven-days", title: "Play 7 Consecutive Days", target: 7 },
  { id: "thirty-days", title: "Play 30 Consecutive Days", target: 30 },
];
