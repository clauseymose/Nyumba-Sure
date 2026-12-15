"use client";

import { useState } from "react";
import { Sparkles, Search, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { describeIntent } from "../services/nlp-parser.service";
import { ParsedSearchIntent } from "../types/ai-search.types";

interface AISearchBarProps {
  onSearch: (intent: ParsedSearchIntent) => void;
}

const EXAMPLE_QUERIES = [
  "2 bedroom near Westlands with parking under Ksh 40,000",
  "3 bedroom with a pool under 80k",
  "Studio under 20k with wifi",
];

export function AISearchBar({ onSearch }: AISearchBarProps) {
  const [query,  setQuery]  = useState("");
  const [parsing, setParsing] = useState(false);
  const [intent,  setIntent]  = useState<ParsedSearchIntent | null>(null);
  const [error,   setError]   = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim() || parsing) return;

    setParsing(true);
    setError(null);
    try {
      const res = await fetch("/api/ai-search/parse", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ query: query.trim() }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Could not understand your search");

      const parsed = json.data as ParsedSearchIntent;
      setIntent(parsed);
      onSearch(parsed);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not understand your search");
    } finally {
      setParsing(false);
    }
  }

  return (
    <div className="space-y-2">
      <form onSubmit={handleSubmit} className="relative">
        <Sparkles size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-purple-500" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder='Try: "2 bedroom near Westlands with parking under Ksh 40,000"'
          aria-label="AI property search"
          className="w-full pl-10 pr-12 py-3 border border-gray-200 dark:border-gray-700
            rounded-2xl text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100
            focus:outline-none focus:ring-2 focus:ring-purple-500 shadow-sm"
        />
        <button
          type="submit"
          disabled={parsing}
          aria-label="Search properties"
          className="absolute right-2 top-1/2 -translate-y-1/2 bg-purple-600 text-white
            p-2 rounded-xl hover:bg-purple-700 transition-colors disabled:opacity-50"
        >
          {parsing ? <Loader2 size={15} className="animate-spin" /> : <Search size={15} />}
        </button>
      </form>

      <div className="flex flex-wrap gap-1.5">
        {EXAMPLE_QUERIES.map((ex) => (
          <button
            key={ex}
            type="button"
            onClick={() => setQuery(ex)}
            className="text-xs text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800
              px-2.5 py-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            {ex}
          </button>
        ))}
      </div>

      <AnimatePresence>
        {intent && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="flex items-center gap-2 text-xs text-purple-700 dark:text-purple-400
              bg-purple-50 dark:bg-purple-950/40 px-3 py-2 rounded-xl"
          >
            <Sparkles size={12} />
            {describeIntent(intent)}
          </motion.div>
        )}
      </AnimatePresence>

      {error && (
        <p className="text-xs text-red-500 dark:text-red-400" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
