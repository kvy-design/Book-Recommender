import { useState, useEffect, useRef } from "react";
import { motion } from "motion/react";
import {
  Search, BookOpen, Sparkles, Star, Brain, Database, Zap,
  X, ChevronDown, Moon, Sun, BarChart3, Github,
  Bookmark, RefreshCw, AlertTriangle, Check,
  Clock, Cpu, TrendingUp, Globe, ChevronRight,
  HelpCircle, ArrowRight, Award,
  Info, SlidersHorizontal,
  RotateCcw, CheckCircle2, AlertCircle, Layers,
  FileText
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, AreaChart, Area
} from "recharts";

// ── Types ──────────────────────────────────────────────────────────────────

type Screen = "home" | "loading" | "results" | "empty" | "error" | "analytics";

interface Book {
  id: number;
  title: string;
  author: string;
  cover: string;
  category: string;
  rating: number;
  similarity: number;
  emotion: string;
  description: string;
  fullDescription: string;
  badges: string[];
  pages: number;
  year: number;
  whyRecommended: string[];
}

interface Filters {
  genre: string;
  emotion: string;
  minRating: number;
  yearFrom: number;
  yearTo: number;
  count: number;
}

// ── Data ───────────────────────────────────────────────────────────────────

const DEFAULT_FILTERS: Filters = {
  genre: "all",
  emotion: "all",
  minRating: 3.5,
  yearFrom: 1990,
  yearTo: 2024,
  count: 12,
};

const MOCK_BOOKS: Book[] = [
  {
    id: 1, title: "The Silent Patient", author: "Alex Michaelides",
    cover: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400&h=580&fit=crop&auto=format",
    category: "Psychological Thriller", rating: 4.5, similarity: 0.94, emotion: "Suspenseful",
    description: "A famous painter shoots her husband five times and then never speaks another word. A criminal psychotherapist is obsessed with uncovering her motive.",
    fullDescription: "Alicia Berenson's life is seemingly perfect. A famous painter married to an in-demand fashion photographer, she lives in a grand house overlooking a park. One evening her husband returns home late from a fashion shoot, and Alicia shoots him five times in the face, and then never speaks another word. Her refusal to talk, or give any kind of explanation, is at first a mystery, then an inspiration to criminal psychotherapist Theo Faber, who becomes obsessed with uncovering her motive. He will discover that nothing is as it seems — and the shocking truth will rock him to his core.",
    badges: ["Mystery", "Thriller", "Psychological"], pages: 336, year: 2019,
    whyRecommended: ["Similar writing style", "Similar emotional tone", "High semantic similarity", "Matches your search intent"],
  },
  {
    id: 2, title: "Gone Girl", author: "Gillian Flynn",
    cover: "https://images.unsplash.com/photo-1519682577862-22b62b24cb33?w=400&h=580&fit=crop&auto=format",
    category: "Crime Thriller", rating: 4.3, similarity: 0.91, emotion: "Tense",
    description: "On their fifth wedding anniversary, Nick Dunne's clever wife goes missing. Under pressure, the mask of the perfect husband begins to slip.",
    fullDescription: "On a warm summer morning in North Carthage, Missouri, it is Nick and Amy Dunne's fifth wedding anniversary. Presents are being wrapped and reservations are being made when Nick's clever wife disappears. Under mounting pressure from police and media — and a growing pool of suspects — Nick's perfect façade starts to unravel. Though he swears it isn't what it looks like, it looks very bad for Nick.",
    badges: ["Mystery", "Thriller", "Drama"], pages: 422, year: 2012,
    whyRecommended: ["Female protagonist perspective", "Unreliable narrator", "High semantic similarity", "Unexpected plot twists"],
  },
  {
    id: 3, title: "The Woman in the Window", author: "A.J. Finn",
    cover: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400&h=580&fit=crop&auto=format",
    category: "Psychological Thriller", rating: 4.1, similarity: 0.89, emotion: "Mysterious",
    description: "An agoraphobic woman spies on her neighbors and witnesses something she shouldn't. What did she really see — and can anyone believe her?",
    fullDescription: "Anna Fox lives alone — a recluse in her New York City home, unable to venture outside. She spends her day drinking wine, watching old movies, and spying on her neighbors. Then the Russells move into the house across the way: a father, a mother, their teenage son. The perfect family. But when Anna witnesses something she was never meant to see, she must decide what she knows and who to tell.",
    badges: ["Mystery", "Thriller", "Suspense"], pages: 427, year: 2018,
    whyRecommended: ["Similar writing style", "Female detective theme", "High semantic similarity", "Atmospheric mystery"],
  },
  {
    id: 4, title: "Big Little Lies", author: "Liane Moriarty",
    cover: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=400&h=580&fit=crop&auto=format",
    category: "Mystery Drama", rating: 4.4, similarity: 0.87, emotion: "Dramatic",
    description: "Three women's lives collide at a school trivia night that ends with a murder — and six suspects under investigation in this darkly comic thriller.",
    fullDescription: "Big Little Lies is a brilliant take on ex-husbands and second wives, mothers and daughters, schoolyard scandal, and the dangerous little lies we tell ourselves. Explosively funny and endlessly surprising, it is about the lies we tell to protect our children and ourselves — and how the truth can, and will, burst open.",
    badges: ["Mystery", "Drama", "Literary Fiction"], pages: 460, year: 2014,
    whyRecommended: ["Strong female characters", "Similar emotional tone", "High semantic similarity", "Unexpected resolution"],
  },
  {
    id: 5, title: "The Girl with the Dragon Tattoo", author: "Stieg Larsson",
    cover: "https://images.unsplash.com/photo-1532012197267-da84d127e765?w=400&h=580&fit=crop&auto=format",
    category: "Crime Thriller", rating: 4.6, similarity: 0.86, emotion: "Intense",
    description: "A disgraced journalist and a brilliant hacker uncover dark family secrets spanning 40 years in this definitive work of Scandinavian noir.",
    fullDescription: "Harriet Vanger, a scion of one of Sweden's wealthiest families, disappeared over forty years ago. Her aged uncle suspects murder and has hired journalist Mikael Blomkvist to investigate. Aided by the gifted Lisbeth Salander — a 24-year-old genius hacker with a troubled past — Blomkvist pieces together a dark and twisted family history that implicates far more than just the Vanger family.",
    badges: ["Thriller", "Mystery", "Noir"], pages: 672, year: 2005,
    whyRecommended: ["Female investigator protagonist", "Unexpected plot twists", "High semantic similarity", "Matches your search intent"],
  },
  {
    id: 6, title: "In the Woods", author: "Tana French",
    cover: "https://images.unsplash.com/photo-1524578271613-d73af0e29615?w=400&h=580&fit=crop&auto=format",
    category: "Police Procedural", rating: 4.2, similarity: 0.84, emotion: "Atmospheric",
    description: "Detective Rob Ryan is assigned to investigate a child's murder — in the same Dublin woods where he survived a mysterious childhood trauma 20 years earlier.",
    fullDescription: "As dusk approaches a small Dublin suburb, three children do not return from the woods. When police arrive, they find only one — Rob Ryan — frozen and mute with his back against an oak tree. Twenty years later, Rob Ryan is a detective on the Dublin Murder Squad, and the woods are about to yield another secret: a 12-year-old girl found dead on an archaeological site.",
    badges: ["Mystery", "Thriller", "Literary"], pages: 429, year: 2007,
    whyRecommended: ["Similar writing style", "Atmospheric storytelling", "High semantic similarity", "Detective protagonist"],
  },
  {
    id: 7, title: "Sharp Objects", author: "Gillian Flynn",
    cover: "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400&h=580&fit=crop&auto=format",
    category: "Psychological Thriller", rating: 4.0, similarity: 0.83, emotion: "Dark",
    description: "A reporter returns to her small hometown to cover murders of two preteen girls, confronting her own traumatic childhood in the process.",
    fullDescription: "Fresh from a brief stay at a psych clinic, reporter Camille Preaker faces a troubling assignment: she must travel to her tiny hometown of Wind Gap, Missouri, to cover the murders of two preteen girls. Dreading the brutal heat and humidity, as well as her difficult relationship with her mother, Camille pushes on. But before long she finds herself identifying with the young victims — a bit too strongly.",
    badges: ["Thriller", "Horror", "Drama"], pages: 254, year: 2006,
    whyRecommended: ["Female detective protagonist", "Psychological depth", "High semantic similarity", "Unexpected twists"],
  },
  {
    id: 8, title: "Verity", author: "Colleen Hoover",
    cover: "https://images.unsplash.com/photo-1474552226712-ac0f0961a954?w=400&h=580&fit=crop&auto=format",
    category: "Thriller Romance", rating: 4.5, similarity: 0.80, emotion: "Chilling",
    description: "Struggling author Lowen Ashby discovers a terrifying manuscript that could destroy the lives of everyone she cares about — or is it all an elaborate lie?",
    fullDescription: "Lowen Ashby, a struggling writer, gets the gig of a lifetime: co-writing the remaining books in a bestselling series. But when she arrives at the Crawford estate, she finds a hidden autobiography that could be the answer to all her prayers — or the destruction of everything she cares about. It has very disturbing things to say about Verity Crawford's past — and the deaths in her family.",
    badges: ["Thriller", "Romance", "Dark"], pages: 336, year: 2018,
    whyRecommended: ["Unexpected twists", "Similar emotional tone", "High semantic similarity", "Matches your search intent"],
  },
  {
    id: 9, title: "And Then There Were None", author: "Agatha Christie",
    cover: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=400&h=580&fit=crop&auto=format",
    category: "Classic Mystery", rating: 4.7, similarity: 0.77, emotion: "Suspenseful",
    description: "Ten strangers are invited to an isolated island, and are murdered one by one according to the lines of an old nursery rhyme.",
    fullDescription: "Ten people, each with something to hide and something to fear, are invited to a lonely mansion on an isolated island off the Devon coast. Cut off from the mainland, one by one they are murdered in accordance with the lines of an old nursery rhyme. A timeless masterpiece of suspense, and the best-selling mystery novel ever written with over 100 million copies sold.",
    badges: ["Mystery", "Classic", "Thriller"], pages: 272, year: 1939,
    whyRecommended: ["Classic psychological thriller", "Unexpected resolution", "High semantic similarity", "Master of suspense"],
  },
  {
    id: 10, title: "The Housemaid", author: "Freida McFadden",
    cover: "https://images.unsplash.com/photo-1418065460487-3e41a6c84dc5?w=400&h=580&fit=crop&auto=format",
    category: "Psychological Thriller", rating: 4.4, similarity: 0.76, emotion: "Tense",
    description: "A woman desperate for work accepts a housemaid job with the perfect family — until she discovers the chilling truth behind their perfect façade.",
    fullDescription: "Welcome to the family. I only took the job because I needed the money. I didn't ask questions about the strange rules, or wonder why they seemed so perfect. Until the day I found myself locked in a basement bedroom with no way out. My name is Millie Calloway, and I have made a terrible mistake.",
    badges: ["Thriller", "Mystery", "Drama"], pages: 288, year: 2022,
    whyRecommended: ["Similar writing style", "Unexpected twists", "High semantic similarity", "Female protagonist"],
  },
  {
    id: 11, title: "The No. 1 Ladies' Detective Agency", author: "Alexander McCall Smith",
    cover: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=400&h=580&fit=crop&auto=format",
    category: "Cozy Mystery", rating: 4.3, similarity: 0.74, emotion: "Warm",
    description: "Precious Ramotswe opens Botswana's first female-run detective agency, solving cases that reveal the full, warm spectrum of human experience.",
    fullDescription: "Precious Ramotswe is a cheerful, confident woman in Botswana, Africa who decides she needs to make something of herself. Using the inheritance from her father, she opens Botswana's first and only female detective agency — and sets about solving the cases that no one else will touch, with warmth, wisdom, and a sharp eye for the truth.",
    badges: ["Mystery", "Cozy", "Literary"], pages: 235, year: 1998,
    whyRecommended: ["Female detective protagonist", "Similar emotional tone", "High semantic similarity", "Heartwarming mystery"],
  },
  {
    id: 12, title: "The Lovely Bones", author: "Alice Sebold",
    cover: "https://images.unsplash.com/photo-1441974231043-7e0de527a1a4?w=400&h=580&fit=crop&auto=format",
    category: "Literary Fiction", rating: 4.2, similarity: 0.72, emotion: "Haunting",
    description: "A murdered teenage girl narrates from heaven, watching as her family, friends, and killer navigate the aftermath of her death.",
    fullDescription: "My name was Salmon, like the fish; first name Susie. I was fourteen when I was murdered on December 6, 1973. Told from heaven, The Lovely Bones is about the way the world, so vivid and alive, continues to exist after loss — and the profound grief that reverberates through a family torn apart by the murder of their youngest daughter.",
    badges: ["Literary Fiction", "Thriller", "Drama"], pages: 328, year: 2002,
    whyRecommended: ["Similar writing style", "Similar emotional tone", "High semantic similarity", "Unique perspective"],
  },
];

const POPULAR_SEARCHES = [
  "Psychological thriller with unexpected twists",
  "Space opera with political intrigue",
  "Historical romance in Victorian England",
  "Coming of age with magical realism",
  "Murder mystery in a small English village",
  "Dystopian future with a strong female lead",
];

const RECENT_SEARCHES = [
  "A dark fantasy with morally grey characters",
  "Literary fiction exploring grief and loss",
  "Fast-paced thriller with unreliable narrator",
];

const GENRE_OPTIONS = ["all", "Thriller", "Mystery", "Romance", "Fantasy", "Sci-Fi", "Horror", "Literary Fiction", "Historical Fiction", "Cozy Mystery"];
const EMOTION_OPTIONS = ["all", "Suspenseful", "Dark", "Atmospheric", "Romantic", "Uplifting", "Mysterious", "Intense", "Heartwarming", "Tense", "Warm"];

const LOADING_STEPS = [
  { label: "Searching books", detail: "Scanning 247,892 titles in corpus", icon: Search },
  { label: "Generating embeddings", detail: "all-MiniLM-L6-v2 · 384 dimensions", icon: Cpu },
  { label: "Searching vector database", detail: "ChromaDB cosine similarity query", icon: Database },
  { label: "Ranking recommendations", detail: "Scoring and sorting by relevance", icon: TrendingUp },
];

const GENRE_CHART_DATA = [
  { genre: "Thriller", books: 45890 },
  { genre: "Mystery", books: 38420 },
  { genre: "Romance", books: 35120 },
  { genre: "Sci-Fi", books: 28900 },
  { genre: "Fantasy", books: 26540 },
  { genre: "Literary", books: 22180 },
];

const SEARCH_VOLUME_DATA = [
  { day: "Mon", searches: 1240 },
  { day: "Tue", searches: 1890 },
  { day: "Wed", searches: 2340 },
  { day: "Thu", searches: 1780 },
  { day: "Fri", searches: 2890 },
  { day: "Sat", searches: 3240 },
  { day: "Sun", searches: 2670 },
];

// ── Helpers ────────────────────────────────────────────────────────────────

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star key={star} className={`w-3.5 h-3.5 ${star <= Math.floor(rating) ? "fill-amber-400 text-amber-400" : star <= rating + 0.5 ? "fill-amber-200 text-amber-400" : "fill-gray-200 text-gray-300"}`} />
      ))}
      <span className="ml-1 text-xs font-bold text-gray-700">{rating.toFixed(1)}</span>
    </div>
  );
}

function SimilarityBadge({ score }: { score: number }) {
  const pct = Math.round(score * 100);
  return (
    <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${pct >= 90 ? "bg-green-100 text-green-700" : pct >= 80 ? "bg-indigo-100 text-indigo-700" : "bg-amber-100 text-amber-700"}`}>
      {pct}% match
    </span>
  );
}

const EMOTION_COLORS: Record<string, string> = {
  Suspenseful: "bg-orange-100 text-orange-700",
  Tense: "bg-red-100 text-red-700",
  Mysterious: "bg-purple-100 text-purple-700",
  Dramatic: "bg-pink-100 text-pink-700",
  Intense: "bg-rose-100 text-rose-700",
  Atmospheric: "bg-blue-100 text-blue-700",
  Dark: "bg-gray-800 text-gray-100",
  Chilling: "bg-cyan-100 text-cyan-700",
  Warm: "bg-yellow-100 text-yellow-800",
  Haunting: "bg-violet-100 text-violet-700",
};

const BADGE_COLORS: Record<string, string> = {
  Mystery: "bg-indigo-50 text-indigo-600 border-indigo-100",
  Thriller: "bg-red-50 text-red-600 border-red-100",
  Romance: "bg-pink-50 text-pink-600 border-pink-100",
  Fantasy: "bg-violet-50 text-violet-600 border-violet-100",
  "Sci-Fi": "bg-cyan-50 text-cyan-600 border-cyan-100",
  Horror: "bg-gray-800 text-gray-100 border-gray-700",
  Drama: "bg-amber-50 text-amber-700 border-amber-100",
  Psychological: "bg-purple-50 text-purple-600 border-purple-100",
  Noir: "bg-gray-900 text-gray-100 border-gray-700",
  Classic: "bg-emerald-50 text-emerald-700 border-emerald-100",
  Suspense: "bg-orange-50 text-orange-600 border-orange-100",
  Literary: "bg-teal-50 text-teal-600 border-teal-100",
  "Literary Fiction": "bg-teal-50 text-teal-600 border-teal-100",
  Cozy: "bg-yellow-50 text-yellow-700 border-yellow-100",
  Dark: "bg-gray-100 text-gray-700 border-gray-200",
};

// ── TopNav ─────────────────────────────────────────────────────────────────

function TopNav({ screen, onNavigate, darkMode, onToggleDark }: {
  screen: Screen; onNavigate: (s: Screen) => void; darkMode: boolean; onToggleDark: () => void;
}) {
  return (
    <nav className={`sticky top-0 z-40 flex items-center h-16 px-6 border-b ${darkMode ? "bg-[#0F172A]/95 border-white/10 backdrop-blur-md" : "bg-white/95 border-gray-100 backdrop-blur-md shadow-sm"}`}>
      <button onClick={() => onNavigate("home")} className="flex items-center gap-2.5 mr-8">
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#4F46E5] to-[#8B5CF6] flex items-center justify-center shadow-lg shadow-indigo-200">
          <BookOpen className="w-4 h-4 text-white" />
        </div>
        <span className={`font-bold text-sm tracking-tight ${darkMode ? "text-white" : "text-gray-900"}`} style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
          Semantic<span className="text-[#4F46E5]">Books</span>
        </span>
      </button>
      <div className={`hidden md:flex items-center gap-1 flex-1 text-sm font-medium ${darkMode ? "text-slate-400" : "text-gray-500"}`}>
        <span className={darkMode ? "text-slate-300" : "text-gray-700"}>Semantic Book Recommendation</span>
        <span className="mx-2 opacity-30">·</span>
        <span className="text-xs opacity-60">Powered by HuggingFace + ChromaDB</span>
      </div>
      <div className="flex items-center gap-2 ml-auto">
        <button
          onClick={() => onNavigate("analytics")}
          className={`flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg transition-colors ${screen === "analytics" ? "bg-[#4F46E5] text-white" : darkMode ? "text-slate-400 hover:text-white hover:bg-white/10" : "text-gray-500 hover:text-gray-900 hover:bg-gray-100"}`}
        >
          <BarChart3 className="w-4 h-4" />
          <span className="hidden sm:inline">Analytics</span>
        </button>
        <button className={`flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg transition-colors ${darkMode ? "text-slate-400 hover:text-white hover:bg-white/10" : "text-gray-500 hover:text-gray-900 hover:bg-gray-100"}`}>
          <Info className="w-4 h-4" />
          <span className="hidden sm:inline">About</span>
        </button>
        <button className={`flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg transition-colors ${darkMode ? "text-slate-400 hover:text-white hover:bg-white/10" : "text-gray-500 hover:text-gray-900 hover:bg-gray-100"}`}>
          <HelpCircle className="w-4 h-4" />
          <span className="hidden sm:inline">Help</span>
        </button>
        <div className={`w-px h-5 mx-1 ${darkMode ? "bg-white/10" : "bg-gray-200"}`} />
        <button
          onClick={onToggleDark}
          className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${darkMode ? "text-amber-400 hover:bg-white/10" : "text-gray-500 hover:bg-gray-100"}`}
        >
          {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>
    </nav>
  );
}

// ── Sidebar ────────────────────────────────────────────────────────────────

function Sidebar({ filters, onFilterChange, onReset, darkMode, genreOptions = GENRE_OPTIONS }: {
  filters: Filters; onFilterChange: (f: Filters) => void; onReset: () => void; darkMode: boolean;
  genreOptions?: string[];
}) {
  const sidebarBg = darkMode ? "bg-[#070B14]" : "bg-[#0F0D24]";
  const labelColor = "text-slate-400";
  const valueColor = "text-white";
  const inputBg = "bg-white/10 border border-white/10 text-white";
  const inputFocus = "focus:outline-none focus:ring-2 focus:ring-indigo-500/50";

  return (
    <aside className={`w-72 flex-shrink-0 flex flex-col h-full overflow-y-auto ${sidebarBg}`}>
      <div className="px-5 pt-6 pb-4 border-b border-white/10">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-indigo-400" />
          <span className="text-sm font-bold text-white" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Filters</span>
        </div>
        <p className="text-xs text-slate-500 mt-1">Refine your recommendations</p>
      </div>

      <div className="flex-1 px-5 py-5 space-y-6">
        {/* Genre */}
        <div>
          <label className={`block text-xs font-semibold uppercase tracking-wider mb-2 ${labelColor}`}>Genre</label>
          <div className="relative">
            <select
              value={filters.genre}
              onChange={(e) => onFilterChange({ ...filters, genre: e.target.value })}
              className={`w-full text-sm px-3 py-2 rounded-xl appearance-none ${inputBg} ${inputFocus} cursor-pointer`}
            >
              {genreOptions.map((g) => <option key={g} value={g} className="bg-[#0F0D24]">{g === "all" ? "All Genres" : g}</option>)}
            </select>
            <ChevronDown className="absolute right-2.5 top-2.5 w-4 h-4 text-slate-400 pointer-events-none" />
          </div>
        </div>

        {/* Emotional Tone */}
        <div>
          <label className={`block text-xs font-semibold uppercase tracking-wider mb-2 ${labelColor}`}>Emotional Tone</label>
          <div className="relative">
            <select
              value={filters.emotion}
              onChange={(e) => onFilterChange({ ...filters, emotion: e.target.value })}
              className={`w-full text-sm px-3 py-2 rounded-xl appearance-none ${inputBg} ${inputFocus} cursor-pointer`}
            >
              {EMOTION_OPTIONS.map((e) => <option key={e} value={e} className="bg-[#0F0D24]">{e === "all" ? "All Tones" : e}</option>)}
            </select>
            <ChevronDown className="absolute right-2.5 top-2.5 w-4 h-4 text-slate-400 pointer-events-none" />
          </div>
        </div>

        {/* Min Rating */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className={`text-xs font-semibold uppercase tracking-wider ${labelColor}`}>Min Rating</label>
            <span className="text-xs font-bold text-amber-400 flex items-center gap-1">
              <Star className="w-3 h-3 fill-amber-400" /> {filters.minRating.toFixed(1)}
            </span>
          </div>
          <input
            type="range" min={1} max={5} step={0.5} value={filters.minRating}
            onChange={(e) => onFilterChange({ ...filters, minRating: parseFloat(e.target.value) })}
            className="w-full accent-indigo-500 cursor-pointer"
          />
          <div className="flex justify-between text-xs text-slate-600 mt-1"><span>1.0</span><span>5.0</span></div>
        </div>

        {/* Year Range */}
        <div>
          <label className={`block text-xs font-semibold uppercase tracking-wider mb-2 ${labelColor}`}>Publication Year</label>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <span className="text-xs text-slate-500 block mb-1">From</span>
              <input
                type="number" min={1900} max={2024} value={filters.yearFrom}
                onChange={(e) => onFilterChange({ ...filters, yearFrom: parseInt(e.target.value) })}
                className={`w-full text-sm px-3 py-2 rounded-xl ${inputBg} ${inputFocus}`}
              />
            </div>
            <div>
              <span className="text-xs text-slate-500 block mb-1">To</span>
              <input
                type="number" min={1900} max={2024} value={filters.yearTo}
                onChange={(e) => onFilterChange({ ...filters, yearTo: parseInt(e.target.value) })}
                className={`w-full text-sm px-3 py-2 rounded-xl ${inputBg} ${inputFocus}`}
              />
            </div>
          </div>
        </div>

        {/* Count */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className={`text-xs font-semibold uppercase tracking-wider ${labelColor}`}>Recommendations</label>
            <span className="text-xs font-bold text-indigo-400">{filters.count}</span>
          </div>
          <input
            type="range" min={5} max={50} step={5} value={filters.count}
            onChange={(e) => onFilterChange({ ...filters, count: parseInt(e.target.value) })}
            className="w-full accent-indigo-500 cursor-pointer"
          />
          <div className="flex justify-between text-xs text-slate-600 mt-1"><span>5</span><span>50</span></div>
        </div>
      </div>

      <div className="px-5 pb-6">
        <button
          onClick={onReset}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-white/10 text-sm text-slate-400 hover:text-white hover:border-white/20 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Filters
        </button>
      </div>
    </aside>
  );
}

// ── BookCard ───────────────────────────────────────────────────────────────

function BookCard({ book, onView, darkMode }: { book: Book; onView: (b: Book) => void; darkMode: boolean }) {
  const [saved, setSaved] = useState(false);
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`group rounded-2xl overflow-hidden flex flex-col transition-all duration-300 cursor-pointer ${darkMode ? "bg-[#1E293B] border border-white/5 hover:border-indigo-500/30 hover:shadow-2xl hover:shadow-indigo-900/20" : "bg-white border border-gray-100 hover:border-indigo-100 shadow-sm hover:shadow-xl hover:shadow-indigo-50/80"}`}
    >
      {/* Cover */}
      <div className="relative h-52 overflow-hidden bg-indigo-100">
        <img src={book.cover} alt={book.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <div className="absolute top-3 right-3">
          <SimilarityBadge score={book.similarity} />
        </div>
        <div className="absolute bottom-3 left-3">
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${EMOTION_COLORS[book.emotion] || "bg-gray-100 text-gray-700"}`}>
            {book.emotion}
          </span>
        </div>
        <button
          onClick={(e) => { e.stopPropagation(); setSaved(!saved); }}
          className={`absolute top-3 left-3 w-7 h-7 rounded-lg flex items-center justify-center transition-all ${saved ? "bg-[#4F46E5] text-white" : "bg-black/30 text-white/80 hover:bg-[#4F46E5]"}`}
        >
          <Bookmark className={`w-3.5 h-3.5 ${saved ? "fill-white" : ""}`} />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col p-4">
        <div className="mb-2">
          <h3 className={`font-bold text-sm leading-tight mb-0.5 line-clamp-2 ${darkMode ? "text-white" : "text-gray-900"}`} style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
            {book.title}
          </h3>
          <p className={`text-xs ${darkMode ? "text-slate-400" : "text-gray-500"}`}>{book.author}</p>
        </div>

        <div className="flex items-center justify-between mb-3">
          <StarRating rating={book.rating} />
          <span className={`text-xs ${darkMode ? "text-slate-500" : "text-gray-400"}`}>{book.year}</span>
        </div>

        <div className="flex flex-wrap gap-1 mb-3">
          {book.badges.slice(0, 3).map((b) => (
            <span key={b} className={`text-xs font-medium px-2 py-0.5 rounded-md border ${BADGE_COLORS[b] || "bg-gray-50 text-gray-600 border-gray-200"}`}>{b}</span>
          ))}
        </div>

        <p className={`text-xs leading-relaxed line-clamp-3 flex-1 mb-3 ${darkMode ? "text-slate-400" : "text-gray-500"}`}>
          {book.description}
        </p>

        {/* Why Recommended */}
        <div className={`rounded-xl p-3 mb-3 ${darkMode ? "bg-indigo-950/50 border border-indigo-800/30" : "bg-indigo-50/80 border border-indigo-100"}`}>
          <p className={`text-xs font-semibold mb-1.5 ${darkMode ? "text-indigo-300" : "text-indigo-700"}`}>Why Recommended?</p>
          <div className="space-y-1">
            {book.whyRecommended.slice(0, expanded ? 4 : 2).map((r, i) => (
              <div key={i} className={`flex items-center gap-1.5 text-xs ${darkMode ? "text-indigo-400" : "text-indigo-600"}`}>
                <CheckCircle2 className="w-3 h-3 flex-shrink-0" />
                <span>{r}</span>
              </div>
            ))}
            {!expanded && book.whyRecommended.length > 2 && (
              <button onClick={() => setExpanded(true)} className={`text-xs font-medium ${darkMode ? "text-indigo-400 hover:text-indigo-300" : "text-indigo-500 hover:text-indigo-700"}`}>
                +{book.whyRecommended.length - 2} more
              </button>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <button
            onClick={() => onView(book)}
            className="flex-1 py-2 rounded-xl text-xs font-semibold bg-[#4F46E5] text-white hover:bg-[#4338CA] transition-colors"
          >
            View Details
          </button>
          <button className={`flex-1 py-2 rounded-xl text-xs font-semibold transition-colors ${darkMode ? "border border-white/10 text-slate-300 hover:border-indigo-500/50 hover:text-white" : "border border-gray-200 text-gray-600 hover:border-indigo-200 hover:text-indigo-600"}`}>
            Read More
          </button>
        </div>
      </div>
    </motion.div>
  );
}

// ── BookDetailsModal ───────────────────────────────────────────────────────

function BookDetailsModal({ book, onClose, darkMode }: { book: Book; onClose: () => void; darkMode: boolean }) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 10 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl shadow-2xl ${darkMode ? "bg-[#1E293B] border border-white/10" : "bg-white border border-gray-100"}`}
      >
        <button
          onClick={onClose}
          className={`absolute top-4 right-4 z-10 w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${darkMode ? "bg-white/10 text-white hover:bg-white/20" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex flex-col sm:flex-row">
          {/* Cover */}
          <div className="sm:w-56 flex-shrink-0">
            <div className="h-72 sm:h-full relative overflow-hidden rounded-t-3xl sm:rounded-l-3xl sm:rounded-tr-none bg-indigo-100">
              <img src={book.cover} alt={book.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
            </div>
          </div>

          {/* Details */}
          <div className="flex-1 p-6">
            <div className="mb-1">
              <span className={`text-xs font-semibold uppercase tracking-wider ${darkMode ? "text-indigo-400" : "text-indigo-500"}`}>{book.category}</span>
            </div>
            <h2 className={`text-xl font-bold leading-tight mb-1 ${darkMode ? "text-white" : "text-gray-900"}`} style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
              {book.title}
            </h2>
            <p className={`text-sm mb-3 ${darkMode ? "text-slate-400" : "text-gray-500"}`}>by {book.author}</p>

            <div className="flex items-center flex-wrap gap-3 mb-4">
              <StarRating rating={book.rating} />
              <SimilarityBadge score={book.similarity} />
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${EMOTION_COLORS[book.emotion] || "bg-gray-100 text-gray-700"}`}>{book.emotion}</span>
            </div>

            <div className="flex flex-wrap gap-1.5 mb-4">
              {book.badges.map((b) => (
                <span key={b} className={`text-xs font-medium px-2.5 py-1 rounded-lg border ${BADGE_COLORS[b] || "bg-gray-50 text-gray-600 border-gray-200"}`}>{b}</span>
              ))}
            </div>

            <p className={`text-sm leading-relaxed mb-4 ${darkMode ? "text-slate-300" : "text-gray-600"}`}>{book.fullDescription}</p>

            <div className={`grid grid-cols-3 gap-3 mb-4 p-3 rounded-2xl ${darkMode ? "bg-white/5" : "bg-gray-50"}`}>
              <div className="text-center">
                <p className={`text-xs ${darkMode ? "text-slate-500" : "text-gray-400"}`}>Pages</p>
                <p className={`text-sm font-bold ${darkMode ? "text-white" : "text-gray-900"}`}>{book.pages}</p>
              </div>
              <div className="text-center">
                <p className={`text-xs ${darkMode ? "text-slate-500" : "text-gray-400"}`}>Published</p>
                <p className={`text-sm font-bold ${darkMode ? "text-white" : "text-gray-900"}`}>{book.year}</p>
              </div>
              <div className="text-center">
                <p className={`text-xs ${darkMode ? "text-slate-500" : "text-gray-400"}`}>Similarity</p>
                <p className="text-sm font-bold text-indigo-500">{Math.round(book.similarity * 100)}%</p>
              </div>
            </div>

            <div className={`rounded-xl p-3 mb-4 ${darkMode ? "bg-indigo-950/50 border border-indigo-800/30" : "bg-indigo-50 border border-indigo-100"}`}>
              <p className={`text-xs font-bold mb-2 ${darkMode ? "text-indigo-300" : "text-indigo-700"}`}>Why Recommended?</p>
              <div className="grid grid-cols-2 gap-1.5">
                {book.whyRecommended.map((r, i) => (
                  <div key={i} className={`flex items-center gap-1.5 text-xs ${darkMode ? "text-indigo-400" : "text-indigo-600"}`}>
                    <CheckCircle2 className="w-3 h-3 flex-shrink-0" />
                    <span>{r}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <button className="flex-1 py-2.5 rounded-xl text-sm font-semibold bg-[#4F46E5] text-white hover:bg-[#4338CA] transition-colors flex items-center justify-center gap-2">
                <Sparkles className="w-4 h-4" /> Recommend Similar
              </button>
              <button className={`py-2.5 px-4 rounded-xl text-sm font-semibold transition-colors flex items-center gap-2 ${darkMode ? "border border-white/10 text-slate-300 hover:border-indigo-500/50" : "border border-gray-200 text-gray-600 hover:border-indigo-200"}`}>
                <Bookmark className="w-4 h-4" /> Bookmark
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ── LoadingScreen ──────────────────────────────────────────────────────────

function LoadingScreen({ step, query }: { step: number; query: string }) {
  const progress = Math.min((step / LOADING_STEPS.length) * 100, 100);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0F0D24] via-[#1E1B4B] to-[#0F0D24] flex items-center justify-center">
      <div className="w-full max-w-md px-8 text-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#4F46E5] to-[#8B5CF6] flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-indigo-700/40"
        >
          <Sparkles className="w-8 h-8 text-white" />
        </motion.div>

        <h2 className="text-2xl font-bold text-white mb-2" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
          Analyzing your request
        </h2>
        <p className="text-slate-400 text-sm mb-8 line-clamp-1">"{query}"</p>

        {/* Steps */}
        <div className="space-y-3 mb-8 text-left">
          {LOADING_STEPS.map((s, i) => {
            const Icon = s.icon;
            const done = i < step;
            const active = i === step;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: i <= step ? 1 : 0.35, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${done ? "border-green-500/30 bg-green-900/20" : active ? "border-indigo-500/50 bg-indigo-900/30" : "border-white/5 bg-white/5"}`}
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${done ? "bg-green-500" : active ? "bg-[#4F46E5]" : "bg-white/10"}`}>
                  {done ? <Check className="w-4 h-4 text-white" /> : <Icon className={`w-4 h-4 ${active ? "text-white" : "text-slate-500"}`} />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium ${done ? "text-green-400" : active ? "text-white" : "text-slate-500"}`}>{s.label}</p>
                  <p className={`text-xs ${done ? "text-green-600" : active ? "text-slate-400" : "text-slate-600"}`}>{s.detail}</p>
                </div>
                {active && (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="w-4 h-4 border-2 border-indigo-400 border-t-transparent rounded-full"
                  />
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Progress bar */}
        <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
          <motion.div
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5 }}
            className="h-full bg-gradient-to-r from-[#4F46E5] to-[#8B5CF6] rounded-full"
          />
        </div>
        <p className="text-xs text-slate-500 mt-2">{Math.round(progress)}% complete</p>
      </div>
    </div>
  );
}

// ── EmptyState ─────────────────────────────────────────────────────────────

function EmptyState({ query, onReset, darkMode }: { query: string; onReset: () => void; darkMode: boolean }) {
  return (
    <div className={`flex-1 flex items-center justify-center p-12 ${darkMode ? "bg-[#0F172A]" : "bg-[#F8FAFC]"}`}>
      <div className="text-center max-w-sm">
        <div className={`w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-6 ${darkMode ? "bg-[#1E293B]" : "bg-gray-100"}`}>
          <BookOpen className={`w-10 h-10 ${darkMode ? "text-slate-600" : "text-gray-300"}`} />
        </div>
        <h3 className={`text-xl font-bold mb-2 ${darkMode ? "text-white" : "text-gray-900"}`} style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
          No books matched your description
        </h3>
        <p className={`text-sm mb-2 ${darkMode ? "text-slate-400" : "text-gray-500"}`}>
          We searched for <span className={`font-medium ${darkMode ? "text-slate-200" : "text-gray-800"}`}>"{query}"</span> but couldn't find any strong matches.
        </p>
        <div className={`rounded-2xl p-4 mb-6 text-left ${darkMode ? "bg-[#1E293B] border border-white/5" : "bg-white border border-gray-100 shadow-sm"}`}>
          <p className={`text-xs font-bold mb-2 ${darkMode ? "text-slate-300" : "text-gray-700"}`}>Try these suggestions:</p>
          <ul className="space-y-2">
            {["Use different or broader wording", "Remove applied filters", "Try more general keywords", "Check for typos in your query"].map((s) => (
              <li key={s} className={`flex items-center gap-2 text-xs ${darkMode ? "text-slate-400" : "text-gray-500"}`}>
                <ChevronRight className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" />
                {s}
              </li>
            ))}
          </ul>
        </div>
        <button onClick={onReset} className="px-6 py-2.5 bg-[#4F46E5] text-white rounded-xl text-sm font-semibold hover:bg-[#4338CA] transition-colors">
          Try New Search
        </button>
      </div>
    </div>
  );
}

// ── ErrorState ─────────────────────────────────────────────────────────────

function ErrorState({ onRetry, darkMode }: { onRetry: () => void; darkMode: boolean }) {
  return (
    <div className={`flex-1 flex items-center justify-center p-12 ${darkMode ? "bg-[#0F172A]" : "bg-[#F8FAFC]"}`}>
      <div className="text-center max-w-sm">
        <div className="w-20 h-20 rounded-3xl bg-red-100 flex items-center justify-center mx-auto mb-6">
          <AlertTriangle className="w-10 h-10 text-red-500" />
        </div>
        <h3 className={`text-xl font-bold mb-2 ${darkMode ? "text-white" : "text-gray-900"}`} style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
          Service Temporarily Unavailable
        </h3>
        <p className={`text-sm mb-6 ${darkMode ? "text-slate-400" : "text-gray-500"}`}>
          The recommendation service is experiencing issues. This may be due to high traffic or a temporary outage.
        </p>
        <div className={`rounded-2xl p-4 mb-6 ${darkMode ? "bg-red-950/30 border border-red-900/30" : "bg-red-50 border border-red-100"}`}>
          <div className="flex items-center gap-2 mb-2">
            <AlertCircle className="w-4 h-4 text-red-500" />
            <span className="text-xs font-bold text-red-600">Error Details</span>
          </div>
          <p className="text-xs text-red-500 font-mono">ChromaDB connection timeout after 30s</p>
          <p className="text-xs text-red-400 mt-1">Vector database: Unreachable</p>
        </div>
        <div className="flex gap-3 justify-center">
          <button onClick={onRetry} className="flex items-center gap-2 px-5 py-2.5 bg-[#4F46E5] text-white rounded-xl text-sm font-semibold hover:bg-[#4338CA] transition-colors">
            <RefreshCw className="w-4 h-4" /> Retry
          </button>
          <button className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${darkMode ? "border border-white/10 text-slate-300 hover:border-white/20" : "border border-gray-200 text-gray-600 hover:border-gray-300"}`}>
            Contact Support
          </button>
        </div>
      </div>
    </div>
  );
}

// ── AnalyticsScreen ────────────────────────────────────────────────────────

function AnalyticsScreen({ darkMode, onToggleDark, onNavigate }: {
  darkMode: boolean; onToggleDark: () => void; onNavigate: (s: Screen) => void;
}) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/analytics")
      .then((res) => res.json())
      .then((json) => {
        setData(json);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch analytics:", err);
        setLoading(false);
      });
  }, []);

  const cardBg = darkMode ? "bg-[#1E293B] border border-white/5" : "bg-white border border-gray-100 shadow-sm";
  const textPrimary = darkMode ? "text-white" : "text-gray-900";
  const textSecondary = darkMode ? "text-slate-400" : "text-gray-500";

  const stats = data ? [
    { label: "Total Books", value: data.totalBooks.toLocaleString(), delta: "Dataset catalogue size", icon: BookOpen, color: "text-indigo-500", bg: darkMode ? "bg-indigo-950/50" : "bg-indigo-50" },
    { label: "Embedding Model", value: data.embeddingModel, delta: "sentence-transformers / CPU", icon: Brain, color: "text-violet-500", bg: darkMode ? "bg-violet-950/50" : "bg-violet-50" },
    { label: "Vector DB Status", value: data.vectorDbStatus, delta: "Active persistent index", icon: Database, color: "text-green-500", bg: darkMode ? "bg-green-950/50" : "bg-green-50" },
    { label: "Avg Search Time", value: data.avgSearchTime, delta: "Fast ChromaDB cosine search", icon: Zap, color: "text-amber-500", bg: darkMode ? "bg-amber-950/50" : "bg-amber-50" },
    { label: "Recommendation Acc.", value: data.recAccuracy, delta: "Pre-trained MiniLM precision", icon: Award, color: "text-rose-500", bg: darkMode ? "bg-rose-950/50" : "bg-rose-50" },
    { label: "Database Size", value: data.dbSize, delta: "embeddings & metadata file size", icon: Layers, color: "text-cyan-500", bg: darkMode ? "bg-cyan-950/50" : "bg-cyan-50" },
  ] : [];

  if (loading) {
    return (
      <div className={`flex flex-col min-h-screen ${darkMode ? "bg-[#0F172A]" : "bg-[#F8FAFC]"} items-center justify-center`}>
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
          className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full"
        />
        <p className={`text-sm mt-4 ${textSecondary}`}>Loading system analytics...</p>
      </div>
    );
  }

  return (
    <div className={`flex flex-col min-h-screen ${darkMode ? "bg-[#0F172A]" : "bg-[#F8FAFC]"}`}>
      <TopNav screen="analytics" onNavigate={onNavigate} darkMode={darkMode} onToggleDark={onToggleDark} />
      <div className="max-w-6xl mx-auto w-full px-6 py-8">
        <div className="mb-8">
          <h1 className={`text-2xl font-bold mb-1 ${textPrimary}`} style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
            System Analytics
          </h1>
          <p className={`text-sm ${textSecondary}`}>Real-time performance metrics for the semantic recommendation engine</p>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
          {stats.map((s) => {
            const Icon = s.icon;
            return (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                className={`rounded-2xl p-5 ${cardBg}`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center`}>
                    <Icon className={`w-5 h-5 ${s.color}`} />
                  </div>
                  {s.label === "Vector DB Status" && (
                    <span className="flex items-center gap-1 text-xs font-semibold text-green-500">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                      Live
                    </span>
                  )}
                </div>
                <p className={`text-2xl font-bold mb-0.5 ${textPrimary}`} style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>{s.value}</p>
                <p className={`text-xs ${textSecondary}`}>{s.label}</p>
                <p className={`text-xs mt-1 ${darkMode ? "text-slate-500" : "text-gray-400"}`}>{s.delta}</p>
              </motion.div>
            );
          })}
        </div>

        {/* Charts row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className={`rounded-2xl p-5 ${cardBg}`}>
            <h3 className={`font-bold text-sm mb-1 ${textPrimary}`} style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Books by Genre</h3>
            <p className={`text-xs mb-4 ${textSecondary}`}>Distribution across genre categories</p>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={data?.genreChartData || []} barCategoryGap="30%">
                <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.06)"} />
                <XAxis dataKey="genre" tick={{ fontSize: 10, fill: darkMode ? "#94A3B8" : "#9CA3AF" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: darkMode ? "#94A3B8" : "#9CA3AF" }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: darkMode ? "#1E293B" : "#fff", border: `1px solid ${darkMode ? "rgba(255,255,255,0.08)" : "#E5E7EB"}`, borderRadius: "12px", fontSize: 12 }}
                  formatter={(v: number) => [`${v.toLocaleString()} books`, "Count"]}
                />
                <Bar dataKey="books" fill="#4F46E5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className={`rounded-2xl p-5 ${cardBg}`}>
            <h3 className={`font-bold text-sm mb-1 ${textPrimary}`} style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Weekly Search Volume</h3>
            <p className={`text-xs mb-4 ${textSecondary}`}>Semantic queries processed per day</p>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={data?.searchVolumeData || []}>
                <defs>
                  <linearGradient id="searchGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.06)"} />
                <XAxis dataKey="day" tick={{ fontSize: 10, fill: darkMode ? "#94A3B8" : "#9CA3AF" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: darkMode ? "#94A3B8" : "#9CA3AF" }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: darkMode ? "#1E293B" : "#fff", border: `1px solid ${darkMode ? "rgba(255,255,255,0.08)" : "#E5E7EB"}`, borderRadius: "12px", fontSize: 12 }}
                  formatter={(v: number) => [`${v.toLocaleString()} searches`, "Volume"]}
                />
                <Area type="monotone" dataKey="searches" stroke="#8B5CF6" strokeWidth={2} fill="url(#searchGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* System health */}
        <div className={`rounded-2xl p-5 ${cardBg}`}>
          <h3 className={`font-bold text-sm mb-4 ${textPrimary}`} style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>System Health</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {(data?.systemHealth || [
              { label: "HuggingFace API", status: "Operational", ok: true },
              { label: "ChromaDB", status: "Operational", ok: true },
              { label: "Embedding Service", status: "Operational", ok: true },
              { label: "Recommendation Engine", status: "Operational", ok: true },
            ]).map((item: any) => (
              <div key={item.label} className={`p-3 rounded-xl ${darkMode ? "bg-white/5" : "bg-gray-50"}`}>
                <div className="flex items-center gap-1.5 mb-1">
                  <span className={`w-2 h-2 rounded-full ${item.ok ? "bg-green-500" : "bg-amber-500"}`} />
                  <span className={`text-xs font-semibold ${item.ok ? "text-green-500" : "text-amber-500"}`}>{item.status}</span>
                </div>
                <p className={`text-xs ${textSecondary}`}>{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
      <Footer darkMode={darkMode} />
    </div>
  );
}

// ── Footer ─────────────────────────────────────────────────────────────────

function Footer({ darkMode }: { darkMode: boolean }) {
  const linkColor = darkMode ? "text-slate-500 hover:text-slate-300" : "text-gray-400 hover:text-gray-700";
  const borderColor = darkMode ? "border-white/5" : "border-gray-100";
  const bg = darkMode ? "bg-[#080B14]" : "bg-white";

  return (
    <footer className={`border-t ${borderColor} ${bg} mt-auto`}>
      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-6">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-[#4F46E5] to-[#8B5CF6] flex items-center justify-center">
                <BookOpen className="w-3 h-3 text-white" />
              </div>
              <span className={`text-sm font-bold ${darkMode ? "text-white" : "text-gray-900"}`} style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>SemanticBooks</span>
            </div>
            <p className={`text-xs leading-relaxed ${darkMode ? "text-slate-500" : "text-gray-400"}`}>
              AI-powered book discovery using semantic search and vector embeddings.
            </p>
          </div>
          {[
            { heading: "Project", links: ["About", "GitHub", "Documentation", "API Reference"] },
            { heading: "Resources", links: ["HuggingFace", "ChromaDB", "Datasets", "Model Card"] },
            { heading: "Support", links: ["Contact", "Issues", "Contributing", "License"] },
          ].map((col) => (
            <div key={col.heading}>
              <p className={`text-xs font-bold uppercase tracking-wider mb-3 ${darkMode ? "text-slate-400" : "text-gray-500"}`}>{col.heading}</p>
              <ul className="space-y-2">
                {col.links.map((link) => (
                  <li key={link}>
                    <a href="#" className={`text-xs transition-colors ${linkColor}`}>{link}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className={`pt-4 border-t ${borderColor} flex flex-col sm:flex-row items-center justify-between gap-2`}>
          <p className={`text-xs ${darkMode ? "text-slate-600" : "text-gray-400"}`}>
            Built with HuggingFace Transformers · ChromaDB · React · TailwindCSS
          </p>
          <div className="flex items-center gap-4">
            <a href="#" className={`text-xs flex items-center gap-1 ${linkColor}`}><Github className="w-3.5 h-3.5" /> GitHub</a>
            <a href="#" className={`text-xs flex items-center gap-1 ${linkColor}`}><FileText className="w-3.5 h-3.5" /> Docs</a>
            <a href="#" className={`text-xs flex items-center gap-1 ${linkColor}`}><Globe className="w-3.5 h-3.5" /> API</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

// ── HomeScreen ─────────────────────────────────────────────────────────────

function HomeScreen({ onSearch, darkMode, onToggleDark, onNavigate }: {
  onSearch: (q: string) => void; darkMode: boolean; onToggleDark: () => void; onNavigate: (s: Screen) => void;
}) {
  const [inputValue, setInputValue] = useState("");

  const handleSubmit = (q?: string) => {
    const query = q || inputValue;
    if (query.trim()) onSearch(query.trim());
  };

  return (
    <div className={`min-h-screen flex flex-col ${darkMode ? "bg-[#0F172A]" : "bg-[#F8FAFC]"}`}>
      {/* Hero nav */}
      <nav className={`flex items-center justify-between px-8 py-5`}>
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#4F46E5] to-[#8B5CF6] flex items-center justify-center shadow-lg shadow-indigo-200">
            <BookOpen className="w-5 h-5 text-white" />
          </div>
          <span className={`font-bold tracking-tight ${darkMode ? "text-white" : "text-gray-900"}`} style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
            Semantic<span className="text-[#4F46E5]">Books</span>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigate("analytics")}
            className={`flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg transition-colors ${darkMode ? "text-slate-400 hover:text-white hover:bg-white/10" : "text-gray-500 hover:text-gray-900 hover:bg-gray-100"}`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Analytics</span>
          </button>
          <button
            onClick={onToggleDark}
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${darkMode ? "text-amber-400 hover:bg-white/10" : "text-gray-500 hover:bg-gray-100"}`}
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </nav>

      {/* Hero */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 relative">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-gradient-to-r from-indigo-500/10 to-violet-500/10 rounded-full blur-3xl" />
          <div className="absolute top-1/3 left-1/4 w-72 h-72 bg-indigo-500/5 rounded-full blur-3xl" />
          <div className="absolute bottom-1/3 right-1/4 w-72 h-72 bg-violet-500/5 rounded-full blur-3xl" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative w-full max-w-3xl text-center"
        >
          {/* Badge */}
          <div className="flex items-center justify-center mb-6">
            <span className={`flex items-center gap-2 text-xs font-semibold px-4 py-1.5 rounded-full border ${darkMode ? "border-indigo-700/50 bg-indigo-950/50 text-indigo-400" : "border-indigo-200 bg-indigo-50 text-indigo-600"}`}>
              <Sparkles className="w-3.5 h-3.5" />
              AI-Powered Semantic Search · HuggingFace + ChromaDB
            </span>
          </div>

          <h1 className={`text-4xl md:text-5xl font-extrabold leading-tight mb-4 ${darkMode ? "text-white" : "text-gray-900"}`} style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
            Discover Your Next
            <span className="bg-gradient-to-r from-[#4F46E5] to-[#8B5CF6] bg-clip-text text-transparent block mt-1">
              Favorite Book
            </span>
          </h1>
          <p className={`text-base md:text-lg leading-relaxed mb-10 max-w-xl mx-auto ${darkMode ? "text-slate-400" : "text-gray-500"}`}>
            Describe the type of book you're looking for and let AI recommend books using semantic understanding — not just keywords.
          </p>

          {/* Search box */}
          <div className={`relative rounded-2xl border shadow-xl ${darkMode ? "bg-[#1E293B] border-white/10 shadow-black/30" : "bg-white border-gray-200 shadow-indigo-100/60"}`}>
            <div className="flex items-start gap-3 p-4">
              <Search className={`w-5 h-5 mt-0.5 flex-shrink-0 ${darkMode ? "text-slate-500" : "text-gray-400"}`} />
              <textarea
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSubmit(); } }}
                placeholder="Example: A psychological thriller with unexpected twists and a female detective..."
                className={`flex-1 resize-none text-sm bg-transparent outline-none placeholder-gray-400 ${darkMode ? "text-white" : "text-gray-800"}`}
                rows={2}
              />
            </div>
            <div className={`flex items-center justify-between px-4 pb-4 pt-0 border-t ${darkMode ? "border-white/5" : "border-gray-100"} mt-0`}>
              <span className={`text-xs ${darkMode ? "text-slate-500" : "text-gray-400"}`}>{inputValue.length > 0 ? `${inputValue.length} characters · Press Enter to search` : "Describe mood, themes, plot, or writing style"}</span>
              <button
                onClick={() => handleSubmit()}
                disabled={!inputValue.trim()}
                className="flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-[#4F46E5] to-[#8B5CF6] text-white text-sm font-semibold rounded-xl hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed shadow-lg shadow-indigo-200/50"
              >
                <Sparkles className="w-4 h-4" />
                AI Search
              </button>
            </div>
          </div>
        </motion.div>

        {/* Popular searches */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="w-full max-w-3xl mt-8"
        >
          <p className={`text-xs font-bold uppercase tracking-wider mb-3 ${darkMode ? "text-slate-500" : "text-gray-400"}`}>
            Popular Searches
          </p>
          <div className="flex flex-wrap gap-2">
            {POPULAR_SEARCHES.map((s) => (
              <button
                key={s}
                onClick={() => handleSubmit(s)}
                className={`text-xs px-3 py-1.5 rounded-full border transition-all ${darkMode ? "border-white/10 text-slate-400 hover:border-indigo-500/50 hover:text-white hover:bg-indigo-950/50" : "border-gray-200 text-gray-500 hover:border-indigo-200 hover:text-indigo-600 hover:bg-indigo-50"}`}
              >
                {s}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Recent searches */}
        {RECENT_SEARCHES.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="w-full max-w-3xl mt-6"
          >
            <p className={`text-xs font-bold uppercase tracking-wider mb-3 ${darkMode ? "text-slate-500" : "text-gray-400"}`}>
              Recently Searched
            </p>
            <div className="space-y-1.5">
              {RECENT_SEARCHES.map((s) => (
                <button
                  key={s}
                  onClick={() => handleSubmit(s)}
                  className={`flex items-center gap-3 w-full text-left text-xs px-4 py-2.5 rounded-xl transition-colors ${darkMode ? "bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white" : "bg-white hover:bg-gray-50 border border-gray-100 text-gray-600 hover:text-gray-900 shadow-sm"}`}
                >
                  <Clock className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" />
                  {s}
                  <ArrowRight className="w-3 h-3 ml-auto opacity-50" />
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {/* Demo controls */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="w-full max-w-3xl mt-8"
        >
          <p className={`text-xs font-bold uppercase tracking-wider mb-3 ${darkMode ? "text-slate-600" : "text-gray-300"}`}>
            Explore Demo States
          </p>
          <div className="flex flex-wrap gap-2">
            {[
              { label: "Results View", action: "results" as Screen },
              { label: "Empty State", action: "empty" as Screen },
              { label: "Error State", action: "error" as Screen },
              { label: "Analytics", action: "analytics" as Screen },
            ].map((d) => (
              <button
                key={d.label}
                onClick={() => onNavigate(d.action)}
                className={`text-xs px-3 py-1.5 rounded-full border font-mono transition-all ${darkMode ? "border-white/5 text-slate-600 hover:text-slate-400 hover:border-white/10" : "border-gray-100 text-gray-300 hover:text-gray-500 hover:border-gray-200"}`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </motion.div>
      </div>

      <Footer darkMode={darkMode} />
    </div>
  );
}

// ── ResultsScreen ──────────────────────────────────────────────────────────

function ResultsScreen({
  query,
  darkMode,
  onToggleDark,
  onNavigate,
  showEmpty,
  showError,
  onRetry,
  books,
  latency,
  totalSearchedCount,
  genreOptions,
  onSearch
}: {
  query: string;
  darkMode: boolean;
  onToggleDark: () => void;
  onNavigate: (s: Screen) => void;
  showEmpty: boolean;
  showError: boolean;
  onRetry: () => void;
  books: Book[];
  latency: number;
  totalSearchedCount: number;
  genreOptions: string[];
  onSearch: (q: string) => void;
}) {
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [searchInput, setSearchInput] = useState(query);

  const filteredBooks = books.filter((b) => {
    if (filters.genre !== "all" && !b.badges.includes(filters.genre) && b.category.indexOf(filters.genre) === -1) return false;
    if (filters.emotion !== "all" && b.emotion !== filters.emotion) return false;
    if (b.rating < filters.minRating) return false;
    if (b.year < filters.yearFrom || b.year > filters.yearTo) return false;
    return true;
  }).slice(0, filters.count);

  const mainBg = darkMode ? "bg-[#0F172A]" : "bg-[#F8FAFC]";

  return (
    <div className={`flex flex-col min-h-screen ${mainBg}`}>
      <TopNav screen="results" onNavigate={onNavigate} darkMode={darkMode} onToggleDark={onToggleDark} />

      <div className="flex flex-1 overflow-hidden" style={{ height: "calc(100vh - 64px)" }}>
        <Sidebar filters={filters} onFilterChange={setFilters} onReset={() => setFilters(DEFAULT_FILTERS)} darkMode={darkMode} genreOptions={genreOptions} />

        {/* Main content */}
        <main className="flex-1 overflow-y-auto">
          {showError ? (
            <ErrorState onRetry={onRetry} darkMode={darkMode} />
          ) : showEmpty || filteredBooks.length === 0 ? (
            <EmptyState query={query} onReset={() => onNavigate("home")} darkMode={darkMode} />
          ) : (
            <div className="px-6 py-6 max-w-5xl">
              {/* Search bar */}
              <div className={`flex items-center gap-3 rounded-2xl border px-4 py-3 mb-5 ${darkMode ? "bg-[#1E293B] border-white/10" : "bg-white border-gray-200 shadow-sm"}`}>
                <Search className={`w-4 h-4 flex-shrink-0 ${darkMode ? "text-slate-500" : "text-gray-400"}`} />
                <input
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter" && searchInput.trim()) onSearch(searchInput); }}
                  className={`flex-1 text-sm bg-transparent outline-none ${darkMode ? "text-white placeholder-slate-500" : "text-gray-800 placeholder-gray-400"}`}
                  placeholder="Refine your search..."
                />
                <button
                  onClick={() => { if (searchInput.trim()) onSearch(searchInput); }}
                  className="px-4 py-1.5 bg-[#4F46E5] text-white text-xs font-semibold rounded-lg hover:bg-[#4338CA] transition-colors"
                >
                  Search
                </button>
              </div>

              {/* AI Summary */}
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`rounded-2xl border p-4 mb-6 ${darkMode ? "bg-gradient-to-r from-indigo-950/60 to-violet-950/60 border-indigo-700/30" : "bg-gradient-to-r from-indigo-50 to-violet-50 border-indigo-100"}`}
              >
                <div className="flex items-start justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#4F46E5] to-[#8B5CF6] flex items-center justify-center flex-shrink-0">
                      <Sparkles className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <p className={`text-sm font-bold ${darkMode ? "text-white" : "text-gray-900"}`} style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                        We found <span className="text-[#4F46E5]">{books.length}</span> relevant books. Showing top <span className="text-[#4F46E5]">{filteredBooks.length}</span> ranked by semantic similarity.
                      </p>
                      <p className={`text-xs mt-0.5 ${darkMode ? "text-slate-400" : "text-gray-500"}`}>
                        Query: <span className="font-medium italic">"{query}"</span>
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 flex-wrap">
                    <div className={`flex items-center gap-1.5 text-xs ${darkMode ? "text-slate-400" : "text-gray-500"}`}>
                      <Zap className="w-3.5 h-3.5 text-amber-500" />
                      <span>{latency}s latency</span>
                    </div>
                    <div className={`flex items-center gap-1.5 text-xs ${darkMode ? "text-slate-400" : "text-gray-500"}`}>
                      <Cpu className="w-3.5 h-3.5 text-indigo-500" />
                      <span>all-MiniLM-L6-v2</span>
                    </div>
                    <div className={`flex items-center gap-1.5 text-xs ${darkMode ? "text-slate-400" : "text-gray-500"}`}>
                      <Database className="w-3.5 h-3.5 text-violet-500" />
                      <span>{totalSearchedCount.toLocaleString()} books searched</span>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Book grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 pb-8">
                {filteredBooks.map((book, i) => (
                  <motion.div key={book.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                    <BookCard book={book} onView={setSelectedBook} darkMode={darkMode} />
                  </motion.div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>

      {selectedBook && <BookDetailsModal book={selectedBook} onClose={() => setSelectedBook(null)} darkMode={darkMode} />}
    </div>
  );
}

// ── App ────────────────────────────────────────────────────────────────────

export default function App() {
  const [screen, setScreen] = useState<Screen>("home");
  const [query, setQuery] = useState("A psychological thriller with unexpected twists and a female detective");
  const [darkMode, setDarkMode] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);

  // Real dynamic states
  const [books, setBooks] = useState<Book[]>([]);
  const [latency, setLatency] = useState<number>(0.34);
  const [totalSearchedCount, setTotalSearchedCount] = useState<number>(5197);
  const [genres, setGenres] = useState<string[]>(GENRE_OPTIONS);
  const [showErrorState, setShowErrorState] = useState<boolean>(false);
  const [showEmptyState, setShowEmptyState] = useState<boolean>(false);

  // Load unique genres from backend on mount
  useEffect(() => {
    fetch("/api/genres")
      .then((res) => res.json())
      .then((data) => {
        if (data.genres && data.genres.length > 0) {
          setGenres(["all", ...data.genres]);
        }
      })
      .catch((err) => console.error("Failed to load genres:", err));
  }, []);

  const handleSearch = (q: string) => {
    setQuery(q);
    setScreen("loading");
    setLoadingStep(0);
    setShowErrorState(false);
    setShowEmptyState(false);
  };

  const handleNavigate = (s: Screen) => {
    setScreen(s);
  };

  useEffect(() => {
    if (screen !== "loading") return;
    setLoadingStep(0);

    let apiDone = false;
    let animDone = false;
    let nextScreen: Screen = "results";
    let loadedBooks: Book[] = [];
    let searchLatency = 0.34;
    let searchedCount = 5197;

    // Trigger API query
    fetch("/api/recommend", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query })
    })
      .then((res) => {
        if (!res.ok) throw new Error("Search failed");
        return res.json();
      })
      .then((data) => {
        loadedBooks = data.books || [];
        searchLatency = data.latency || 0.05;
        searchedCount = data.total_searched || 5197;
        apiDone = true;
        if (loadedBooks.length === 0) {
          setShowEmptyState(true);
        }
        checkComplete();
      })
      .catch((err) => {
        console.error("API Error:", err);
        apiDone = true;
        setShowErrorState(true);
        checkComplete();
      });

    const checkComplete = () => {
      if (apiDone && animDone) {
        setBooks(loadedBooks);
        setLatency(searchLatency);
        setTotalSearchedCount(searchedCount);
        setScreen(nextScreen);
      }
    };

    const t1 = setTimeout(() => setLoadingStep(1), 500);
    const t2 = setTimeout(() => setLoadingStep(2), 1050);
    const t3 = setTimeout(() => setLoadingStep(3), 1700);
    const t4 = setTimeout(() => setLoadingStep(4), 2300);
    const t5 = setTimeout(() => {
      animDone = true;
      checkComplete();
    }, 2700);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
      clearTimeout(t5);
    };
  }, [screen, query]);

  return (
    <div
      className={darkMode ? "dark" : ""}
      style={{ fontFamily: "'Inter', sans-serif", minHeight: "100vh" }}
    >
      {screen === "home" && (
        <HomeScreen onSearch={handleSearch} darkMode={darkMode} onToggleDark={() => setDarkMode(!darkMode)} onNavigate={handleNavigate} />
      )}
      {screen === "loading" && (
        <LoadingScreen step={loadingStep} query={query} />
      )}
      {screen === "results" && (
        <ResultsScreen
          query={query}
          darkMode={darkMode}
          onToggleDark={() => setDarkMode(!darkMode)}
          onNavigate={handleNavigate}
          showEmpty={showEmptyState}
          showError={showErrorState}
          onRetry={() => handleSearch(query)}
          books={books}
          latency={latency}
          totalSearchedCount={totalSearchedCount}
          genreOptions={genres}
          onSearch={handleSearch}
        />
      )}
      {screen === "empty" && (
        <div className={`flex flex-col min-h-screen ${darkMode ? "bg-[#0F172A]" : "bg-[#F8FAFC]"}`}>
          <TopNav screen="results" onNavigate={handleNavigate} darkMode={darkMode} onToggleDark={() => setDarkMode(!darkMode)} />
          <div className="flex flex-1 overflow-hidden" style={{ height: "calc(100vh - 64px)" }}>
            <Sidebar filters={DEFAULT_FILTERS} onFilterChange={() => {}} onReset={() => {}} darkMode={darkMode} genreOptions={genres} />
            <main className="flex-1 overflow-y-auto">
              <EmptyState query="abstract philosophical fiction about consciousness" onReset={() => handleNavigate("home")} darkMode={darkMode} />
            </main>
          </div>
        </div>
      )}
      {screen === "error" && (
        <div className={`flex flex-col min-h-screen ${darkMode ? "bg-[#0F172A]" : "bg-[#F8FAFC]"}`}>
          <TopNav screen="results" onNavigate={handleNavigate} darkMode={darkMode} onToggleDark={() => setDarkMode(!darkMode)} />
          <div className="flex flex-1 overflow-hidden" style={{ height: "calc(100vh - 64px)" }}>
            <Sidebar filters={DEFAULT_FILTERS} onFilterChange={() => {}} onReset={() => {}} darkMode={darkMode} genreOptions={genres} />
            <main className="flex-1 overflow-y-auto">
              <ErrorState onRetry={() => handleSearch(query)} darkMode={darkMode} />
            </main>
          </div>
        </div>
      )}
      {screen === "analytics" && (
        <AnalyticsScreen darkMode={darkMode} onToggleDark={() => setDarkMode(!darkMode)} onNavigate={handleNavigate} />
      )}
    </div>
  );
}
