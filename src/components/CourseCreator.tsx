import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, GraduationCap, Clock, BookOpen, ChevronRight, AlertCircle, RefreshCw, Coins, X, MessageSquare } from 'lucide-react';
import { Difficulty, Duration, Style, Course } from '../types';

interface CourseCreatorProps {
  onCourseGenerated: (course: Course) => void;
  coins: number;
  onDeductCoins: (amount: number) => boolean;
}

const LOADING_STEPS = [
  'Synthesizing pedagogical framework for your topic...',
  'Structuring learning paths and chronological modules...',
  'Drafting exhaustive, multi-chapter lessons & code snippets...',
  'Generating interactive, conceptual check quizzes...',
  'Creating customized hands-on mini-projects...',
  'Validating learning goals and assembling resource indexes...'
];

export default function CourseCreator({ onCourseGenerated, coins, onDeductCoins }: CourseCreatorProps) {
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('beginner');
  const [duration, setDuration] = useState<Duration>('standard');
  const [style, setStyle] = useState<Style>('conversational');
  const [includeQuiz, setIncludeQuiz] = useState(true);
  const [includeProject, setIncludeProject] = useState(true);
  const [loading, setLoading] = useState(false);
  const [loadingStepIndex, setLoadingStepIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [customPrompt, setCustomPrompt] = useState('');
  const [showCustomPromptModal, setShowCustomPromptModal] = useState(false);
  const [tempCustomPrompt, setTempCustomPrompt] = useState('');

  // Cycle loading messages while loading
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (loading) {
      interval = setInterval(() => {
        setLoadingStepIndex((prev) => (prev + 1) % LOADING_STEPS.length);
      }, 4000);
    } else {
      setLoadingStepIndex(0);
    }
    return () => clearInterval(interval);
  }, [loading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;

    if (coins < 20) {
      setError("Insufficient Credit Coins! Generating a course requires 20 coins. Please use the daily check-in in the Dashboard tab to earn coins.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/courses/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          topic,
          difficulty,
          duration,
          style,
          includeQuiz,
          includeProject,
          customPrompt,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate course. Please try again.');
      }

      const checkDeduct = onDeductCoins(20);
      if (!checkDeduct) {
        throw new Error('Insufficient coins to complete course generation.');
      }

      onCourseGenerated(data);
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred. Please verify your GEMINI_API_KEY in Secrets.');
    } finally {
      setLoading(false);
    }
  };

  const sampleTopics = [
    'Introduction to Quantum Computing',
    'Financial Literacy & Smart Investing',
    'Full-Stack Web Development with React & Node',
    'The Science of Sleep and Cognitive Performance',
    'Mastering Culinary Knife Skills & Sauces'
  ];

  return (
    <div id="course-creator" className="w-full max-w-3xl mx-auto">
      <AnimatePresence mode="wait">
        {!loading ? (
          <motion.div
            key="creator-form"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="premium-glass-card premium-glow-shadow rounded-2xl p-8 transition-colors duration-200"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-violet-50 dark:bg-violet-950/40 rounded-xl text-violet-600 dark:text-violet-400">
                <Sparkles className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <h1 className="text-2xl font-black text-slate-900 dark:text-stone-50 tracking-tight">Create an AI Course</h1>
                <p className="text-slate-500 dark:text-stone-400 text-sm">Enter any topic and we'll craft a bespoke interactive course for you.</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Topic Input */}
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700 dark:text-stone-300 block">Course Subject or Topic</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="e.g., Advanced JavaScript Design Patterns, Astrobiology & Kepler missions..."
                    className="w-full pl-4 pr-32 py-3.5 bg-slate-50 dark:bg-stone-900 border border-slate-200 dark:border-stone-800 rounded-xl text-slate-900 dark:text-stone-100 placeholder:text-slate-400 dark:placeholder:text-stone-500 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:bg-white dark:focus:bg-stone-900/50 transition-all text-base font-medium"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setTempCustomPrompt(customPrompt);
                      setShowCustomPromptModal(true);
                    }}
                    className={`absolute right-2 top-2 px-3 py-2 rounded-lg text-xs font-black transition-all flex items-center gap-1 cursor-pointer ${
                      customPrompt
                        ? 'bg-violet-600 hover:bg-violet-700 text-white'
                        : 'bg-violet-50 hover:bg-violet-100 dark:bg-violet-950/40 dark:hover:bg-violet-900/40 text-violet-600 dark:text-violet-400 border border-violet-100 dark:border-violet-900/30'
                    }`}
                    title="Write detailed custom prompt instructions for the AI"
                  >
                    <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                    <span>AI Prompt</span>
                  </button>
                </div>
                {customPrompt && (
                  <div className="flex items-center justify-between bg-violet-50/50 dark:bg-violet-950/20 border border-violet-100/50 dark:border-violet-900/30 p-2.5 rounded-xl text-[11px] font-bold text-violet-700 dark:text-violet-400 mt-2 animate-fade-in">
                    <span className="flex items-center gap-1.5 max-w-[85%] truncate">
                      <Sparkles className="w-3.5 h-3.5 animate-pulse shrink-0 text-violet-500" />
                      <span className="truncate">Applied custom instructions: "{customPrompt}"</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setCustomPrompt('')}
                      className="p-1 hover:bg-violet-100 dark:hover:bg-violet-950 text-violet-500 hover:text-violet-700 dark:hover:text-violet-300 rounded-lg transition-all cursor-pointer shrink-0"
                      title="Clear custom instructions"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}
                {/* Suggestions */}
                <div className="pt-2">
                  <span className="text-xs text-slate-400 dark:text-stone-500 font-bold">Popular Ideas:</span>
                  <div className="flex flex-wrap gap-2 mt-1.5">
                    {sampleTopics.map((t, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setTopic(t)}
                        className="text-xs bg-slate-100 dark:bg-stone-800 hover:bg-violet-500/10 hover:text-violet-600 dark:hover:text-violet-400 text-slate-600 dark:text-stone-300 px-3 py-1.5 rounded-full font-bold transition-all border border-transparent hover:border-violet-100 dark:hover:border-violet-900/40 cursor-pointer"
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Grid of Options */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Difficulty */}
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 dark:text-stone-200 flex items-center gap-2">
                    <GraduationCap className="w-4 h-4 text-violet-500" /> Target Difficulty
                  </label>
                  <div className="grid grid-cols-3 gap-2 bg-slate-50 dark:bg-stone-900/50 p-1 rounded-xl border border-slate-200 dark:border-stone-800">
                    {(['beginner', 'intermediate', 'advanced'] as const).map((diff) => (
                      <button
                        key={diff}
                        type="button"
                        onClick={() => setDifficulty(diff)}
                        className={`py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                          difficulty === diff
                            ? 'bg-white dark:bg-stone-800 text-violet-600 dark:text-violet-400 shadow-sm border border-slate-100 dark:border-stone-700'
                            : 'text-slate-500 hover:text-slate-800 dark:text-stone-400 dark:hover:text-stone-200'
                        }`}
                      >
                        {diff}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Duration / Depth */}
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 dark:text-stone-200 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-violet-500" /> Course Depth & Length
                  </label>
                  <div className="grid grid-cols-3 gap-2 bg-slate-50 dark:bg-stone-900/50 p-1 rounded-xl border border-slate-200 dark:border-stone-800">
                    {(['short', 'standard', 'deep'] as const).map((dur) => (
                      <button
                        key={dur}
                        type="button"
                        onClick={() => setDuration(dur)}
                        className={`py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                          duration === dur
                            ? 'bg-white dark:bg-stone-800 text-violet-600 dark:text-violet-400 shadow-sm border border-slate-100 dark:border-stone-700'
                            : 'text-slate-500 hover:text-slate-800 dark:text-stone-400 dark:hover:text-stone-200'
                        }`}
                      >
                        {dur === 'short' ? 'Brief' : dur === 'standard' ? 'Standard' : 'Deep Dive'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Course Style */}
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700 dark:text-stone-200 flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-violet-500" /> Teaching Persona & Tone
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {([
                    { key: 'conversational', label: 'Conversational', desc: 'Friendly, warm, interactive' },
                    { key: 'professional', label: 'Professional', desc: 'Clear, direct, industry-focused' },
                    { key: 'academic', label: 'Academic', desc: 'Rigorous, thorough, textbook-like' },
                    { key: 'story-driven', label: 'Story-driven', desc: 'Narrative-based learning' }
                  ] as const).map(({ key, label, desc }) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setStyle(key)}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        style === key
                          ? 'border-violet-500 bg-violet-500/10 dark:bg-violet-950/30 ring-2 ring-violet-500/10'
                          : 'border-slate-200 dark:border-stone-800 bg-white/50 dark:bg-stone-900/30 hover:border-slate-300 dark:hover:border-stone-700'
                      }`}
                    >
                      <span className={`block text-xs font-bold ${style === key ? 'text-violet-600 dark:text-violet-400' : 'text-slate-700 dark:text-stone-300'}`}>
                        {label}
                      </span>
                      <span className="block text-[10px] text-slate-400 dark:text-stone-500 mt-1 leading-tight">{desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Toggle Extras */}
              <div className="border-t border-slate-100 dark:border-stone-800 pt-6 flex flex-wrap gap-6">
                <label className="flex items-center gap-3 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={includeQuiz}
                    onChange={(e) => setIncludeQuiz(e.target.checked)}
                    className="w-4.5 h-4.5 rounded border-slate-300 dark:border-stone-700 text-violet-600 focus:ring-violet-500 focus:ring-opacity-25 bg-white dark:bg-stone-900"
                  />
                  <div>
                    <span className="text-sm font-bold text-slate-700 dark:text-stone-300 block">Interactive Quizzes</span>
                    <span className="text-[11px] text-slate-400 dark:text-stone-500 block">Add custom checks for understanding.</span>
                  </div>
                </label>

                <label className="flex items-center gap-3 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={includeProject}
                    onChange={(e) => setIncludeProject(e.target.checked)}
                    className="w-4.5 h-4.5 rounded border-slate-300 dark:border-stone-700 text-violet-600 focus:ring-violet-500 focus:ring-opacity-25 bg-white dark:bg-stone-900"
                  />
                  <div>
                    <span className="text-sm font-bold text-slate-700 dark:text-stone-300 block">Hands-on Mini-Projects</span>
                    <span className="text-[11px] text-slate-400 dark:text-stone-500 block">Add structural coding/applied challenges.</span>
                  </div>
                </label>
              </div>

              {/* Error messages */}
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 bg-red-50 border border-red-100 rounded-xl text-red-700 flex items-start gap-3 text-sm font-medium"
                >
                  <AlertCircle className="w-5 h-5 shrink-0 text-red-500 mt-0.5" />
                  <div>
                    <span className="font-bold">Generation Failed:</span> {error}
                  </div>
                </motion.div>
              )}

              {/* Cost Badge */}
              <div className="flex items-center justify-between text-xs font-bold text-slate-500 bg-slate-50/50 dark:bg-stone-900/60 p-3.5 rounded-xl border border-slate-100 dark:border-stone-800">
                <span className="flex items-center gap-1.5 dark:text-stone-300">
                  <Coins className="w-4 h-4 text-amber-500 animate-pulse" />
                  Course Generation Cost
                </span>
                <span className="text-violet-600 dark:text-violet-400 font-extrabold flex items-center gap-1">
                  <span>-20 Coins</span>
                  <span className="text-slate-400 dark:text-stone-500 font-normal">(Balance: {coins} coins)</span>
                </span>
              </div>

              {/* Generate Button */}
              <button
                type="submit"
                className="w-full bg-cosmic-gradient hover-cosmic-gradient text-white font-black py-4 px-6 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-violet-500/20 hover:scale-[1.01] active:scale-[0.98] transition-all cursor-pointer text-base"
              >
                <Sparkles className="w-5 h-5 animate-spin-slow text-yellow-300" />
                Craft My Custom Course
                <ChevronRight className="w-5 h-5" />
              </button>
            </form>
          </motion.div>
        ) : (
          <motion.div
            key="loading-screen"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.3 }}
            className="premium-glass-card premium-glow-shadow rounded-2xl p-12 text-center flex flex-col items-center justify-center min-h-[450px] transition-colors"
          >
            <div className="relative mb-8">
              <div className="w-24 h-24 rounded-full bg-violet-50 dark:bg-violet-950/30 flex items-center justify-center">
                <GraduationCap className="w-12 h-12 text-violet-600 dark:text-violet-400 animate-bounce" />
              </div>
              <div className="absolute top-0 right-0 p-1.5 bg-yellow-400 text-white rounded-full border-4 border-white dark:border-stone-950 animate-spin">
                <Sparkles className="w-4 h-4" />
              </div>
            </div>

            <h2 className="text-2xl font-black text-slate-800 dark:text-stone-100 mb-2">Coursify AI is Building</h2>
            <p className="text-slate-400 dark:text-stone-400 text-sm max-w-md mx-auto mb-8">
              We are utilizing the server-side Gemini API to structure a premium, hyper-focused learning path for your topic: <span className="font-bold text-slate-600 dark:text-stone-200">"{topic}"</span>.
            </p>

            <div className="w-full max-w-sm bg-slate-100 dark:bg-stone-800 h-2 rounded-full overflow-hidden mb-6">
              <motion.div
                className="bg-cosmic-gradient h-full rounded-full"
                animate={{
                  width: ['0%', '10%', '35%', '60%', '85%', '98%'],
                }}
                transition={{
                  duration: 22,
                  ease: 'easeInOut',
                }}
              />
            </div>

            {/* Stepper text */}
            <div className="h-10 flex items-center justify-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={loadingStepIndex}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.4 }}
                  className="text-violet-600 dark:text-violet-400 font-bold text-sm flex items-center gap-2"
                >
                  <RefreshCw className="w-4 h-4 animate-spin text-violet-500" />
                  {LOADING_STEPS[loadingStepIndex]}
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        )}

        {showCustomPromptModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs select-text">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.2 }}
              className="w-full max-w-lg bg-white dark:bg-stone-900 border border-slate-100 dark:border-stone-800 rounded-3xl p-6 shadow-2xl relative overflow-hidden flex flex-col gap-4 text-slate-800 dark:text-stone-100"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-50 dark:border-stone-800 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-violet-100 dark:bg-violet-950/45 flex items-center justify-center text-violet-600 dark:text-violet-400">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-slate-950 dark:text-white">AI Custom Instructions</h3>
                    <p className="text-[11px] text-slate-400 dark:text-stone-500">Guide the Gemini model with specific prompts or requests</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCustomPromptModal(false)}
                  className="p-1.5 hover:bg-slate-50 dark:hover:bg-stone-800 rounded-lg text-slate-400 hover:text-slate-600 dark:text-stone-500 dark:hover:text-stone-300 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Body */}
              <div className="space-y-3">
                <p className="text-xs font-bold text-slate-700 dark:text-stone-300">
                  Write detailed guidelines or curriculum directions (optional):
                </p>
                <textarea
                  value={tempCustomPrompt}
                  onChange={(e) => setTempCustomPrompt(e.target.value)}
                  placeholder="e.g., Explain all code snippets line-by-line, focus more on functional components, include industry standard TypeScript practices, explain math formulas with everyday analogies..."
                  rows={4}
                  className="w-full p-3 bg-slate-50 dark:bg-stone-900 border border-slate-200 dark:border-stone-800 rounded-xl text-xs text-slate-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all placeholder:text-slate-400 dark:placeholder:text-stone-500 font-medium leading-relaxed resize-none"
                />
                <p className="text-[10px] text-slate-400 dark:text-stone-500 leading-normal font-semibold">
                  Note: These guidelines will be embedded directly into the Gemini generation framework, allowing you to influence course chapters, custom code patterns, quiz focus points, or mini-project challenges.
                </p>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCustomPromptModal(false)}
                  className="flex-1 py-2.5 px-4 bg-slate-100 hover:bg-slate-200 dark:bg-stone-800 dark:hover:bg-stone-750 text-slate-700 dark:text-stone-200 rounded-xl text-xs font-extrabold transition-all cursor-pointer border border-slate-200/50 dark:border-stone-700/50 text-center"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCustomPrompt(tempCustomPrompt);
                    setShowCustomPromptModal(false);
                  }}
                  className="flex-1 py-2.5 px-4 bg-gradient-to-r from-violet-600 to-indigo-600 hover:opacity-95 text-white rounded-xl text-xs font-black transition-all cursor-pointer text-center shadow-md shadow-violet-600/10"
                >
                  Apply Instructions
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
