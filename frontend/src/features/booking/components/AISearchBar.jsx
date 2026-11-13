import React, { useState } from 'react';
import { Search, Sparkles, MapPin, X, ArrowRight, Compass } from 'lucide-react';
import { parseAISearchQuery } from '../services/aiSearchParser';

export default function AISearchBar({ onAISearch, currentCity }) {
  const [promptInput, setPromptInput] = useState('');
  const [parsedFeedback, setParsedFeedback] = useState(null);

  const samplePrompts = [
    "Find water parks near Jaipur for 4 people this Sunday",
    "Book a train from Delhi to Agra",
    "Find authentic local food near Konark",
    "Book an appointment with a doctor near Mumbai",
    "Find tickets for Taj Mahal tomorrow morning"
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!promptInput.trim()) return;
    const parsed = parseAISearchQuery(promptInput);
    setParsedFeedback(parsed.detectedPrompt);
    onAISearch(parsed);
  };

  const handleSelectSample = (sampleText) => {
    setPromptInput(sampleText);
    const parsed = parseAISearchQuery(sampleText);
    setParsedFeedback(parsed.detectedPrompt);
    onAISearch(parsed);
  };

  return (
    <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 z-20 mb-8">
      <div className="bg-[#fffdf5] rounded-3xl shadow-xl shadow-[#3a1805]/15 border border-amber-200 p-4 md:p-6 transition-all">
        
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="flex items-center justify-between text-xs font-bold text-[#3a1805] uppercase tracking-wider">
            <span className="flex items-center gap-1.5 text-orange-600">
              <Sparkles className="w-4 h-4 text-orange-600 animate-pulse" />
              Universal Veda AI Search Prompt
            </span>
            <span className="text-[11px] text-amber-900/70 lowercase font-medium hidden sm:inline">
              Active Context: <strong className="text-[#3a1805] font-bold">{currentCity}</strong>
            </span>
          </div>

          <div className="relative flex items-center">
            <Search className="w-5 h-5 absolute left-4 text-orange-600 pointer-events-none" />
            <input
              type="text"
              value={promptInput}
              onChange={(e) => setPromptInput(e.target.value)}
              placeholder="Ask Veda AI: 'Water parks near Jaipur', 'Train Delhi to Agra', 'Doctor in Mumbai'..."
              className="w-full pl-12 pr-28 py-3.5 bg-white border border-amber-300 rounded-2xl text-sm font-medium text-[#2b1103] focus:outline-none focus:ring-2 focus:ring-orange-500 shadow-inner"
            />
            
            {promptInput && (
              <button
                type="button"
                onClick={() => {
                  setPromptInput('');
                  setParsedFeedback(null);
                }}
                className="absolute right-24 text-amber-800 hover:text-orange-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}

            <button
              type="submit"
              className="absolute right-2 px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold shadow-md shadow-orange-600/30 flex items-center gap-1 cursor-pointer transition-all"
            >
              <span>Search</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>

        {/* AI Intent Feedback pill */}
        {parsedFeedback && (
          <div className="mt-2.5 px-3 py-1.5 rounded-xl bg-orange-100/80 border border-orange-200 text-xs font-semibold text-orange-900 flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-orange-600" />
            <span>{parsedFeedback}</span>
          </div>
        )}

        {/* Sample Prompt Chips */}
        <div className="mt-3.5 pt-3 border-t border-amber-200/60 flex items-center gap-2 overflow-x-auto scrollbar-none">
          <span className="text-[11px] font-bold text-amber-900/80 shrink-0 flex items-center gap-1">
            <Compass className="w-3.5 h-3.5 text-orange-600" />
            Try prompts:
          </span>
          {samplePrompts.map((sample, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSelectSample(sample)}
              className="px-3 py-1 rounded-xl bg-white border border-amber-200 text-[11px] font-medium text-[#3a1805] hover:bg-amber-100/60 whitespace-nowrap transition-colors cursor-pointer"
            >
              "{sample}"
            </button>
          ))}
        </div>

      </div>
    </div>
  );
}
