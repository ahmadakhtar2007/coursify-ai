import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BookOpen, Clock, BarChart, ChevronRight, Trash2, Calendar, Award, Flame, Check, Sparkles, Share2, Copy, X, ExternalLink } from 'lucide-react';
import { Course } from '../types';
import Leaderboard from './Leaderboard';

interface CourseLibraryProps {
  courses: Course[];
  onSelectCourse: (courseId: string, initialTab?: 'lesson' | 'certificate') => void;
  onDeleteCourse: (courseId: string) => void;
  onCreateNewClick: () => void;
  streakCount: number;
  hasCheckedInToday: boolean;
  onCheckIn: () => void;
  onSimulateYesterday: () => void;
  streakHistory: string[];
  currentUser: any | null;
  currentUserName?: string;
  currentUserCoins: number;
}

export default function CourseLibrary({
  courses,
  onSelectCourse,
  onDeleteCourse,
  onCreateNewClick,
  streakCount,
  hasCheckedInToday,
  onCheckIn,
  onSimulateYesterday,
  streakHistory,
  currentUser,
  currentUserName,
  currentUserCoins
}: CourseLibraryProps) {
  const [sharingCourse, setSharingCourse] = useState<Course | null>(null);
  const [sharingStreak, setSharingStreak] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [courseToDelete, setCourseToDelete] = useState<Course | null>(null);

  const getShareText = () => {
    const url = window.location.origin;
    if (sharingStreak) {
      return `🔥 Keeping the momentum strong with a ${streakCount}-day learning streak on Coursify AI!\n\n⚡ Building personalized, interactive, AI-powered curriculums daily.\n\nJoin me in upskilling today:\n👉 ${url}\n\n#CoursifyAI #LifelongLearning #AI`;
    }
    if (!sharingCourse) return '';

    const { title, progress, completed, difficulty } = sharingCourse.metadata;
    if (completed) {
      return `🏆 I just completed the "${title}" course on Coursify AI! (${difficulty} level)\n\n🎓 Got my certificate of completion after completing all learning modules and interactive exercises!\n\n🔥 Current streak: ${streakCount} Days\n👉 Build your custom AI curriculum:\n${url}\n\n#CoursifyAI #AIEducation #Certified`;
    } else {
      return `📈 I'm currently studying "${title}" on Coursify AI! (${difficulty} level)\n\n📊 Progress: ${progress}% complete\n🔥 Current streak: ${streakCount} Days\n👉 Customize your study path with AI:\n${url}\n\n#CoursifyAI #StudyStreak #EdTech`;
    }
  };

  const handleCopyText = () => {
    const text = getShareText();
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleSocialShare = (platform: 'twitter' | 'linkedin' | 'facebook' | 'whatsapp') => {
    const text = encodeURIComponent(getShareText());
    const url = encodeURIComponent(window.location.origin);
    let shareUrl = '';

    switch (platform) {
      case 'twitter':
        shareUrl = `https://twitter.com/intent/tweet?text=${text}`;
        break;
      case 'linkedin':
        shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${url}`;
        break;
      case 'facebook':
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${url}`;
        break;
      case 'whatsapp':
        shareUrl = `https://api.whatsapp.com/send?text=${text}`;
        break;
    }

    if (shareUrl) {
      window.open(shareUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case 'beginner':
        return 'bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30';
      case 'intermediate':
        return 'bg-violet-50 text-violet-700 border-violet-100 dark:bg-violet-950/20 dark:text-violet-400 dark:border-violet-900/30';
      case 'advanced':
        return 'bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/30';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-100 dark:bg-stone-800 dark:text-stone-300 dark:border-stone-700';
    }
  };

  const getStyleLabel = (style: string) => {
    switch (style) {
      case 'conversational': return 'Conversational';
      case 'professional': return 'Professional';
      case 'academic': return 'Academic';
      case 'story-driven': return 'Narrative-based';
      default: return style;
    }
  };

  const formatDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
      return 'Recent';
    }
  };

  const getTodayString = () => {
    const d = new Date();
    const offset = d.getTimezoneOffset();
    const localDate = new Date(d.getTime() - (offset * 60 * 1000));
    return localDate.toISOString().split('T')[0];
  };

  const getWeekDates = () => {
    const current = new Date();
    const day = current.getDay();
    // JS getDay(): 0 = Sunday, 1 = Monday, ..., 6 = Saturday
    // Adjust Mon to be index 0
    const diff = current.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(current.setDate(diff));
    
    const week = [];
    const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    for (let i = 0; i < 7; i++) {
      const nextDay = new Date(monday);
      nextDay.setDate(monday.getDate() + i);
      const offset = nextDay.getTimezoneOffset();
      const localDate = new Date(nextDay.getTime() - (offset * 60 * 1000));
      const dateStr = localDate.toISOString().split('T')[0];
      week.push({
        label: weekdays[i],
        dateStr,
        isToday: dateStr === getTodayString()
      });
    }
    return week;
  };

  const weekDates = getWeekDates();

  return (
    <div className="space-y-6">
      {/* Dashboard Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-stone-50">Your Learning Dashboard</h2>
          <p className="text-slate-500 dark:text-stone-400 text-xs">Pick up where you left off or start a new curriculum.</p>
        </div>
        <button
          onClick={onCreateNewClick}
          className="bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold py-2 px-4 rounded-xl shadow-sm transition-all cursor-pointer flex items-center gap-1.5"
        >
          + Generate New
        </button>
      </div>

      {/* Gamified Daily Sign-In & Streak Tracker */}
      <div className="bg-gradient-to-r from-violet-600/10 via-indigo-600/10 to-violet-600/5 dark:from-violet-950/20 dark:via-indigo-950/20 dark:to-stone-900/10 p-5 rounded-2xl border border-violet-100/50 dark:border-violet-900/30 flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-5 shadow-xs">
        <div className="flex items-center gap-4">
          <div className="relative">
            <motion.div 
              animate={{ scale: hasCheckedInToday ? 1 : [1, 1.05, 1] }}
              transition={{ repeat: Infinity, duration: 2.5, ease: "easeInOut" }}
              className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-lg ${
                hasCheckedInToday
                  ? 'bg-gradient-to-tr from-emerald-500 to-teal-500 shadow-emerald-500/20'
                  : 'bg-gradient-to-tr from-amber-500 to-orange-500 shadow-amber-500/20'
              }`}
            >
              <Flame className={`w-8 h-8 ${hasCheckedInToday ? 'fill-emerald-100/20' : 'fill-amber-100/20 animate-pulse'}`} />
            </motion.div>
            {hasCheckedInToday && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-emerald-500 text-white border-2 border-white dark:border-stone-900 rounded-full flex items-center justify-center text-[10px] font-extrabold">
                ✓
              </span>
            )}
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-slate-800 dark:text-stone-100 flex items-center gap-2 flex-wrap">
              <span>{streakCount} Day Learning Streak</span>
              {hasCheckedInToday ? (
                <span className="text-[10px] bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 font-extrabold px-2 py-0.5 rounded-md border border-emerald-100 dark:border-emerald-900/30">Active</span>
              ) : (
                <span className="text-[10px] bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 font-extrabold px-2 py-0.5 rounded-md border border-amber-100 dark:border-amber-900/30 animate-pulse">Needs Check-In</span>
              )}
              <button
                onClick={() => {
                  setSharingStreak(true);
                  setSharingCourse(null);
                }}
                className="inline-flex items-center gap-1 text-[10px] text-violet-600 dark:text-violet-400 font-extrabold px-2 py-0.5 rounded-md border border-violet-100 dark:border-violet-900/30 bg-violet-50/50 dark:bg-violet-950/30 hover:bg-violet-100 dark:hover:bg-violet-900/50 transition-colors cursor-pointer ml-1"
                title="Share your streak on social media"
              >
                <Share2 className="w-3 h-3" /> Share Streak
              </button>
            </h3>
            <p className="text-slate-400 dark:text-stone-400 text-xs mt-1 leading-relaxed">
              {hasCheckedInToday
                ? "Excellent! You have claimed your daily check-in and received your Credit Coins."
                : "Sign in today to preserve your streak and earn +5 Credit Coins (+20 bonus coins on day 7)!"
              }
            </p>
          </div>
        </div>

        {/* Weekly Progress & CTA Controls */}
        <div className="flex flex-col sm:flex-row items-center gap-4 justify-end">
          {/* Calendar week display */}
          <div className="flex items-center gap-1.5 p-1.5 bg-white/60 dark:bg-stone-900/60 rounded-xl border border-slate-100 dark:border-stone-800 shadow-2xs w-full sm:w-auto overflow-x-auto">
            {weekDates.map((day) => {
              const isCheckedIn = streakHistory.includes(day.dateStr);
              return (
                <div key={day.dateStr} className="flex flex-col items-center gap-1 px-1 py-0.5 min-w-[36px]">
                  <span className={`text-[9px] font-extrabold ${day.isToday ? 'text-indigo-600 dark:text-indigo-400 font-black' : 'text-slate-400 dark:text-stone-500'}`}>
                    {day.label}
                  </span>
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center border transition-all text-xs font-bold ${
                    isCheckedIn
                      ? 'bg-emerald-500 border-emerald-500 text-white shadow-sm shadow-emerald-500/20'
                      : day.isToday
                        ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/20 ring-2 ring-indigo-500/20'
                        : 'border-slate-200 dark:border-stone-800 text-slate-300 dark:text-stone-700 bg-slate-50/50 dark:bg-stone-900/30'
                  }`}>
                    {isCheckedIn ? (
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    ) : (
                      <span>{day.label[0]}</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Action button & Simulator testing trigger */}
          <div className="flex flex-col items-stretch sm:items-end gap-1.5 w-full sm:w-auto">
            {hasCheckedInToday ? (
              <button
                disabled
                className="w-full sm:w-auto bg-slate-100 dark:bg-stone-800 text-slate-400 dark:text-stone-500 font-bold text-xs py-2.5 px-5 rounded-xl border border-slate-200 dark:border-stone-700 flex items-center justify-center gap-1.5 cursor-not-allowed transition-all"
              >
                <Check className="w-3.5 h-3.5 text-emerald-500" /> Signed In Today
              </button>
            ) : (
              <button
                onClick={onCheckIn}
                className="w-full sm:w-auto bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white font-bold text-xs py-2.5 px-5 rounded-xl shadow-md shadow-violet-500/10 hover:shadow-lg hover:shadow-violet-500/15 active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 animate-pulse" /> Sign In Today
              </button>
            )}
            
            <button
              onClick={onSimulateYesterday}
              className="text-[9px] text-indigo-500 hover:text-indigo-600 dark:text-indigo-400 dark:hover:text-indigo-300 font-bold underline cursor-pointer text-center sm:text-right"
              title="Change last login to yesterday to test active streak building in real-time"
            >
              Test: Simulate Yesterday's Sign-In
            </button>
          </div>
        </div>
      </div>

      {/* Dynamic Bento Layout: Courses Panel on the Left, Leaderboard on the Right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Main Panel: Courses List */}
        <div className="lg:col-span-2 space-y-6">
          {courses.length === 0 ? (
            <div className="text-center py-16 bg-white dark:bg-stone-900 rounded-2xl border border-slate-100 dark:border-stone-800 shadow-sm p-8">
              <div className="w-16 h-16 bg-slate-50 dark:bg-stone-800 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400 dark:text-stone-500">
                <BookOpen className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-stone-100 mb-1">Your Course Library is Empty</h3>
              <p className="text-slate-400 dark:text-stone-400 text-sm mb-6 max-w-sm mx-auto">
                Start your learning journey by generating your first AI-crafted interactive course.
              </p>
              <button
                onClick={onCreateNewClick}
                className="bg-violet-600 hover:bg-violet-700 text-white font-semibold py-2.5 px-6 rounded-xl shadow-md shadow-violet-500/10 active:scale-[0.98] transition-all cursor-pointer text-sm"
              >
                Create First Course
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {courses.map((course) => (
                <motion.div
                  key={course.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -2 }}
                  transition={{ duration: 0.2 }}
                  className="bg-white dark:bg-stone-900 rounded-2xl border border-slate-100 dark:border-stone-800 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition-all relative overflow-hidden group"
                >
                  {/* Background Accent Stripe */}
                  <div className={`absolute top-0 left-0 right-0 h-1.5 ${
                    course.metadata.completed ? 'bg-emerald-500' : 'bg-violet-500'
                  }`} />

                  <div>
                    {/* Header tags */}
                    <div className="flex items-center justify-between gap-2 mb-4 pt-1">
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${getDifficultyColor(course.metadata.difficulty)}`}>
                        {course.metadata.difficulty}
                      </span>
                      
                      <div className="flex items-center gap-2">
                        {course.metadata.completed && (
                          <span className="flex items-center gap-1 text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/30 px-2.5 py-1 rounded-full uppercase tracking-wider">
                            <Award className="w-3 h-3" /> Certified
                          </span>
                        )}
                        
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSharingCourse(course);
                            setSharingStreak(false);
                          }}
                          className="p-1.5 text-slate-400 dark:text-stone-500 hover:text-violet-600 dark:hover:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-950/30 rounded-lg transition-colors cursor-pointer"
                          title="Share Course Progress"
                        >
                          <Share2 className="w-4 h-4" />
                        </button>
                        
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setCourseToDelete(course);
                          }}
                          className="p-1.5 text-slate-400 dark:text-stone-500 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors cursor-pointer"
                          title="Delete Course"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Course Title */}
                    <h3 className="text-lg font-bold text-slate-800 dark:text-stone-100 line-clamp-1 leading-snug group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">
                      {course.metadata.title}
                    </h3>
                    <p className="text-slate-400 dark:text-stone-400 text-xs mt-1.5 line-clamp-2 leading-relaxed">
                      {course.metadata.description}
                    </p>

                    {/* Horizontal line divider */}
                    <div className="border-t border-slate-100/80 dark:border-stone-800 my-4" />

                    {/* Course details */}
                    <div className="grid grid-cols-2 gap-y-3 gap-x-2 text-slate-500 dark:text-stone-400 text-xs font-medium">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-slate-400 dark:text-stone-50" />
                        <span>{course.metadata.estimatedHours} Hours</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <BookOpen className="w-4 h-4 text-slate-400 dark:text-stone-50 animate-pulse" />
                        <span>{course.metadata.modulesCount} Modules</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <BarChart className="w-4 h-4 text-slate-400 dark:text-stone-50" />
                        <span>Style: {getStyleLabel(course.metadata.style)}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-slate-400 dark:text-stone-50" />
                        <span>{formatDate(course.metadata.createdAt)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Progress segment */}
                  <div className="mt-6 pt-4 border-t border-slate-50 dark:border-stone-800">
                    <div className="flex justify-between items-center text-[11px] font-bold text-slate-600 dark:text-stone-300 mb-1.5">
                      <span>Course Progress</span>
                      <span>{course.metadata.progress}%</span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-stone-800 h-2 rounded-full overflow-hidden mb-4">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          course.metadata.completed ? 'bg-emerald-500' : 'bg-violet-500'
                        }`}
                        style={{ width: `${course.metadata.progress}%` }}
                      />
                    </div>

                    {course.metadata.completed ? (
                      <div className="flex gap-2.5">
                        <button
                          onClick={() => onSelectCourse(course.id, 'lesson')}
                          className="flex-1 font-semibold py-2.5 px-4 rounded-xl flex items-center justify-center gap-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400 dark:hover:bg-emerald-900/30 transition-all cursor-pointer text-xs"
                        >
                          Review
                          <ChevronRight className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onSelectCourse(course.id, 'certificate')}
                          className="flex-1 font-bold py-2.5 px-4 rounded-xl flex items-center justify-center gap-1.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white shadow-md shadow-amber-500/10 transition-all cursor-pointer text-xs"
                        >
                          <Award className="w-4 h-4" />
                          Certificate
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => onSelectCourse(course.id)}
                        className="w-full font-semibold py-2.5 px-4 rounded-xl flex items-center justify-center gap-1 bg-violet-600 hover:bg-violet-700 text-white shadow-sm hover:shadow shadow-violet-500/10 transition-all cursor-pointer text-xs"
                      >
                        Continue Learning
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Sidebar Panel: Top Learners Leaderboard */}
        <div className="lg:col-span-1">
          <Leaderboard 
            currentUser={currentUser}
            currentUserName={currentUserName}
            currentUserCoins={currentUserCoins}
          />
        </div>
      </div>

      {/* Social Share Modal Popup overlay */}
      <AnimatePresence>
        {(sharingCourse || sharingStreak) && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.2 }}
              className="w-full max-w-lg bg-white dark:bg-stone-900 border border-slate-100 dark:border-stone-800 rounded-3xl p-6 shadow-2xl relative overflow-hidden flex flex-col gap-5 text-slate-800 dark:text-stone-100"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-50 dark:border-stone-800 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-violet-100 dark:bg-violet-950/45 flex items-center justify-center text-violet-600 dark:text-violet-400">
                    <Share2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-slate-950 dark:text-white">Share Your Progress</h3>
                    <p className="text-[11px] text-slate-400 dark:text-stone-450">Tell the world about your commitment!</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setSharingCourse(null);
                    setSharingStreak(false);
                  }}
                  className="p-1.5 hover:bg-slate-50 dark:hover:bg-stone-800 rounded-lg text-slate-400 hover:text-slate-600 dark:text-stone-500 dark:hover:text-stone-300 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Dynamic Live Visual Card Preview */}
              <div className="bg-gradient-to-br from-violet-600 via-indigo-700 to-indigo-950 p-6 rounded-2xl text-white shadow-lg relative overflow-hidden border border-violet-500/10 flex flex-col justify-between min-h-[170px]">
                {/* Background decorative mesh */}
                <div className="absolute top-0 right-0 w-36 h-36 bg-white/5 rounded-full blur-2xl pointer-events-none" />
                <div className="absolute -bottom-10 -left-10 w-44 h-44 bg-violet-500/10 rounded-full blur-3xl pointer-events-none" />

                <div className="flex justify-between items-start gap-3 relative z-10">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-violet-200 bg-white/10 px-2 py-0.5 rounded-md">
                      {sharingStreak ? "Global Achievement" : "Course Progress Card"}
                    </span>
                    <h4 className="text-base font-black tracking-tight mt-1.5 leading-snug">
                      {sharingStreak 
                        ? `${currentUserName || "Coursify Student"} is on fire!` 
                        : (sharingCourse?.metadata.title || "AI Course")
                      }
                    </h4>
                    <p className="text-xs text-violet-100 mt-1 max-w-[280px] line-clamp-2">
                      {sharingStreak 
                        ? "Consistently building custom AI study paths and claiming interactive rewards."
                        : (sharingCourse?.metadata.description || "Interactive personalized learning journey.")
                      }
                    </p>
                  </div>

                  <div className="flex flex-col items-end shrink-0">
                    <div className="bg-white/10 p-2 rounded-xl flex items-center justify-center border border-white/5">
                      <Flame className="w-6 h-6 text-amber-400 fill-amber-400" />
                    </div>
                    <span className="text-xs font-black text-amber-300 mt-1">{streakCount} Days</span>
                  </div>
                </div>

                <div className="flex justify-between items-end border-t border-white/10 pt-4 mt-6 relative z-10">
                  <div className="text-[10px] text-violet-200">
                    <span>Verified via </span>
                    <span className="font-extrabold text-white">Coursify.AI</span>
                  </div>
                  
                  <div className="text-right">
                    {sharingStreak ? (
                      <div className="text-right">
                        <div className="text-[9px] text-violet-200">Total Reward Wealth</div>
                        <div className="text-xs font-black text-white">{currentUserCoins} Coins 🪙</div>
                      </div>
                    ) : (
                      <div className="text-right">
                        <div className="text-[9px] text-violet-200">Completion rate</div>
                        <div className="text-xs font-black text-emerald-300">{sharingCourse?.metadata.progress}%</div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Text Preview Box */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 dark:text-stone-500 uppercase tracking-wider block">Post Preview</label>
                <div className="bg-slate-50 dark:bg-stone-950 p-3 rounded-xl border border-slate-100 dark:border-stone-850 text-[11px] leading-relaxed font-medium font-sans text-slate-600 dark:text-stone-300 select-all whitespace-pre-wrap max-h-[110px] overflow-y-auto">
                  {getShareText()}
                </div>
              </div>

              {/* Action grid (Socials & Copy button) */}
              <div className="space-y-3">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <button
                    onClick={() => handleSocialShare('twitter')}
                    className="py-2.5 px-3 bg-stone-950 dark:bg-stone-800 hover:bg-stone-800 dark:hover:bg-stone-700 text-white rounded-xl text-[10px] font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs border border-stone-850 dark:border-stone-750"
                  >
                    <svg className="w-3.5 h-3.5 fill-white" viewBox="0 0 24 24">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                    </svg>
                    Share on X
                  </button>

                  <button
                    onClick={() => handleSocialShare('linkedin')}
                    className="py-2.5 px-3 bg-[#0077b5] hover:bg-[#006297] text-white rounded-xl text-[10px] font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs"
                  >
                    <svg className="w-3.5 h-3.5 fill-white" viewBox="0 0 24 24">
                      <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.779-1.75-1.75s.784-1.75 1.75-1.75 1.75.779 1.75 1.75-.784 1.75-1.75 1.75zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                    </svg>
                    LinkedIn
                  </button>

                  <button
                    onClick={() => handleSocialShare('facebook')}
                    className="py-2.5 px-3 bg-[#1877f2] hover:bg-[#166fe5] text-white rounded-xl text-[10px] font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs"
                  >
                    <svg className="w-3.5 h-3.5 fill-white" viewBox="0 0 24 24">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                    </svg>
                    Facebook
                  </button>

                  <button
                    onClick={() => handleSocialShare('whatsapp')}
                    className="py-2.5 px-3 bg-[#25D366] hover:bg-[#20ba5a] text-white rounded-xl text-[10px] font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs"
                  >
                    <svg className="w-3.5 h-3.5 fill-white" viewBox="0 0 24 24">
                      <path d="M12.012 2.25c-5.306 0-9.625 4.314-9.625 9.617 0 1.837.518 3.557 1.414 5.037L2.438 21.8l5.127-1.345a9.57 9.57 0 0 0 4.447 1.1c5.3 0 9.619-4.314 9.619-9.617 0-5.303-4.319-9.617-9.619-9.617zm0 17.653c-1.618 0-3.2-.435-4.582-1.258l-.328-.195-3.067.805.819-2.99-.214-.341a8.033 8.033 0 0 1-1.233-4.22c0-4.453 3.63-8.077 8.082-8.077s8.082 3.624 8.082 8.077-3.63 8.077-8.082 8.077z"/>
                    </svg>
                    WhatsApp
                  </button>
                </div>

                <div className="border-t border-slate-50 dark:border-stone-850 pt-3 flex items-center gap-2">
                  <button
                    onClick={handleCopyText}
                    className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm ${
                      copied 
                        ? 'bg-emerald-500 hover:bg-emerald-600 text-white' 
                        : 'bg-violet-600 hover:bg-violet-700 text-white'
                    }`}
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4 stroke-[3]" /> Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" /> Copy Text Content
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {courseToDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.2 }}
              className="w-full max-w-md bg-white dark:bg-stone-900 border border-slate-100 dark:border-stone-800 rounded-3xl p-6 shadow-2xl relative overflow-hidden flex flex-col gap-5 text-slate-800 dark:text-stone-100"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-50 dark:border-stone-800 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-red-100 dark:bg-red-950/45 flex items-center justify-center text-red-600 dark:text-red-400 animate-pulse">
                    <Trash2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-slate-950 dark:text-white">Delete Course</h3>
                    <p className="text-[11px] text-slate-400 dark:text-stone-450">This action cannot be undone</p>
                  </div>
                </div>
                <button
                  onClick={() => setCourseToDelete(null)}
                  className="p-1.5 hover:bg-slate-50 dark:hover:bg-stone-800 rounded-lg text-slate-400 hover:text-slate-600 dark:text-stone-500 dark:hover:text-stone-300 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Content body */}
              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-700 dark:text-stone-300">
                  Are you sure you want to delete <span className="text-red-600 dark:text-red-400 font-extrabold">"{courseToDelete.metadata.title}"</span>?
                </p>
                <p className="text-[11px] text-slate-450 dark:text-stone-450 leading-relaxed font-medium">
                  By deleting this course, you will lose all progress, saved Pomodoro focus hours, completed quizzes, and interactive reward progress. It will be removed from your local profile and synced cloud library.
                </p>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={() => setCourseToDelete(null)}
                  className="flex-1 py-2.5 px-4 bg-slate-100 hover:bg-slate-200 dark:bg-stone-800 dark:hover:bg-stone-750 text-slate-700 dark:text-stone-200 rounded-xl text-xs font-extrabold transition-all cursor-pointer border border-slate-200/50 dark:border-stone-700/50 text-center"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    onDeleteCourse(courseToDelete.id);
                    setCourseToDelete(null);
                  }}
                  className="flex-1 py-2.5 px-4 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-black transition-all cursor-pointer text-center shadow-md shadow-red-600/10 hover:shadow-lg hover:shadow-red-600/15"
                >
                  Yes, Delete Course
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
