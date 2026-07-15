import React, { useState, useEffect } from 'react';
import Markdown from 'react-markdown';
import { 
  BookOpen, ChevronLeft, CheckCircle2, Circle, AlertCircle, Award, 
  HelpCircle, Code, Link2, Bot, ChevronRight, Check, Play, PlayCircle,
  Download, X, Trophy, Sparkles, Timer, Pause, RotateCcw, Coffee,
  Volume2, VolumeX, Plus, Minus, Trash2, Star, MessageSquare
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { Course, CourseModule } from '../types';
import AITutor from './AITutor';
import Certificate from './Certificate';
import InteractiveVideoPlayer from './InteractiveVideoPlayer';
import { downloadCoursePDF } from '../utils/pdfGenerator';
import { collection, addDoc } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';

interface CourseViewerProps {
  course: Course;
  onBackToLibrary: () => void;
  onUpdateCourse: (updatedCourse: Course) => void;
  isPremium: boolean;
  onUpgradeClick: () => void;
  initialTab?: 'lesson' | 'video' | 'quiz' | 'project' | 'certificate';
  onDeleteCourse?: (courseId: string) => void;
}

export default function CourseViewer({ course, onBackToLibrary, onUpdateCourse, isPremium, onUpgradeClick, initialTab, onDeleteCourse }: CourseViewerProps) {
  const [activeModuleIndex, setActiveModuleIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<'lesson' | 'video' | 'quiz' | 'project' | 'certificate'>(initialTab || 'lesson');
  const [tutorOpen, setTutorOpen] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Feedback Modal states
  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);
  const [feedbackRating, setFeedbackRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [feedbackTags, setFeedbackTags] = useState<string[]>([]);
  const [feedbackComment, setFeedbackComment] = useState('');
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const [completedModuleTitle, setCompletedModuleTitle] = useState('');

  // Pomodoro Focus Timer states
  const [pomodoroMode, setPomodoroMode] = useState<'focus' | 'shortBreak' | 'longBreak'>('focus');
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [sessionDuration, setSessionDuration] = useState(25 * 60);
  const [timerActive, setTimerActive] = useState(false);
  const [studyTimes, setStudyTimes] = useState<Record<string, number>>({});
  const [audioMuted, setAudioMuted] = useState(false);
  const [sessionCompleteMsg, setSessionCompleteMsg] = useState<string | null>(null);

  const MODE_DURATIONS = {
    focus: 25 * 60,
    shortBreak: 5 * 60,
    longBreak: 15 * 60,
  };

  // Quiz state
  const [currentQuizIndex, setCurrentQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  // Pop-up Quiz states
  const [isPopUpQuizOpen, setIsPopUpQuizOpen] = useState(false);
  const [popUpCurrentIndex, setPopUpCurrentIndex] = useState(0);
  const [popUpSelectedOption, setPopUpSelectedOption] = useState<number | null>(null);
  const [popUpSubmitted, setPopUpSubmitted] = useState(false);
  const [popUpScore, setPopUpScore] = useState(0);
  const [popUpFinished, setPopUpFinished] = useState(false);

  const handleStartPopUpQuiz = () => {
    setPopUpCurrentIndex(0);
    setPopUpSelectedOption(null);
    setPopUpSubmitted(false);
    setPopUpScore(0);
    setPopUpFinished(false);
    setIsPopUpQuizOpen(true);
  };

  const handlePopUpSelectOption = (idx: number) => {
    if (popUpSubmitted) return;
    setPopUpSelectedOption(idx);
  };

  const handlePopUpSubmitAnswer = () => {
    if (popUpSelectedOption === null || popUpSubmitted) return;

    const isCorrect = popUpSelectedOption === activeModule.quiz[popUpCurrentIndex].correctAnswer;
    if (isCorrect) {
      setPopUpScore(prev => prev + 1);
    }
    setPopUpSubmitted(true);
  };

  const handlePopUpNextQuestion = () => {
    setPopUpSelectedOption(null);
    setPopUpSubmitted(false);

    if (popUpCurrentIndex + 1 < activeModule.quiz.length) {
      setPopUpCurrentIndex(prev => prev + 1);
    } else {
      setPopUpFinished(true);
      // Trigger confetti
      const totalQs = activeModule.quiz.length;
      const finalScore = popUpScore + (popUpSelectedOption === activeModule.quiz[popUpCurrentIndex].correctAnswer ? 1 : 0);
      if (finalScore === totalQs) {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.5 }
        });
      } else {
        confetti({
          particleCount: 40,
          spread: 30,
          origin: { y: 0.6 }
        });
      }
    }
  };

  // Calculate dynamic syllabus completion progress
  const completedModulesCount = course.modules.filter(m => m.completed).length;
  const totalModulesCount = course.modules.length;
  const computedProgressPercent = totalModulesCount > 0 ? Math.round((completedModulesCount / totalModulesCount) * 100) : 0;
  const svgRadius = 16;
  const svgStrokeWidth = 3;
  const svgCircumference = 2 * Math.PI * svgRadius;
  const svgStrokeDashoffset = svgCircumference - (computedProgressPercent / 100) * svgCircumference;

  const activeModule = course.modules[activeModuleIndex] || course.modules[0];

  // Auto-switch away from certificate if switching courses
  useEffect(() => {
    setActiveTab(initialTab || 'lesson');
    setActiveModuleIndex(0);
  }, [course.id, initialTab]);

  // Load study times from localStorage
  useEffect(() => {
    const stored = localStorage.getItem(`coursify_study_times_${course.id}`);
    if (stored) {
      try {
        setStudyTimes(JSON.parse(stored));
      } catch (e) {
        console.error('Error parsing study times', e);
      }
    } else {
      setStudyTimes({});
    }
    // Pause any active timer when course changes
    setTimerActive(false);
    setTimeLeft(MODE_DURATIONS.focus);
    setSessionDuration(MODE_DURATIONS.focus);
    setPomodoroMode('focus');
  }, [course.id]);

  // Handle timer tick and study time updates
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (timerActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            setTimerActive(false);
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });

        // Increment study time for active module if in focus mode
        if (pomodoroMode === 'focus' && activeModule) {
          setStudyTimes(prev => {
            const currentSeconds = prev[activeModule.id] || 0;
            const updated = {
              ...prev,
              [activeModule.id]: currentSeconds + 1
            };
            localStorage.setItem(`coursify_study_times_${course.id}`, JSON.stringify(updated));
            return updated;
          });
        }
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timerActive, timeLeft, pomodoroMode, activeModule?.id, course.id]);

  const playChime = () => {
    if (audioMuted) return;
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      
      const playTone = (time: number, freq: number, duration: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, time);
        gain.gain.setValueAtTime(0.15, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(time);
        osc.stop(time + duration);
      };

      const now = ctx.currentTime;
      playTone(now, 830.61, 0.4); // Ab5
      playTone(now + 0.15, 1046.50, 0.6); // C6
    } catch (e) {
      console.warn('Audio Context blocked or unsupported', e);
    }
  };

  const handleTimerComplete = () => {
    playChime();
    confetti({
      particleCount: 40,
      spread: 45,
      origin: { y: 0.85 }
    });
    
    const msg = pomodoroMode === 'focus' 
      ? `Focus Session Complete! Fantastic job studying "${activeModule.title}". Take a well-deserved break!`
      : `Break is over! Time to get back to "${activeModule.title}" and continue your focus session.`;
    
    setSessionCompleteMsg(msg);
    setTimeout(() => setSessionCompleteMsg(null), 8000);
  };

  const handleModeChange = (mode: 'focus' | 'shortBreak' | 'longBreak') => {
    setPomodoroMode(mode);
    setTimerActive(false);
    const duration = MODE_DURATIONS[mode];
    setTimeLeft(duration);
    setSessionDuration(duration);
  };

  const adjustMinutes = (delta: number) => {
    if (timerActive) return;
    setTimeLeft(prev => {
      const newTime = prev + (delta * 60);
      const clampedTime = Math.max(60, newTime);
      setSessionDuration(clampedTime);
      return clampedTime;
    });
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const formatStudyTime = (seconds: number) => {
    if (!seconds) return '0s';
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    
    if (h > 0) {
      return `${h}h ${m}m ${s}s`;
    }
    if (m > 0) {
      return `${m}m ${s}s`;
    }
    return `${s}s`;
  };

  // Handle module completion
  const handleMarkModuleComplete = () => {
    const updatedModules = [...course.modules];
    updatedModules[activeModuleIndex] = {
      ...activeModule,
      completed: true
    };

    const completedCount = updatedModules.filter(m => m.completed).length;
    const progress = Math.round((completedCount / updatedModules.length) * 100);
    const completed = progress === 100;

    // Trigger confetti on full course completion
    if (completed && !course.metadata.completed) {
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.5 }
      });
      setActiveTab('certificate');
    } else {
      // Trigger a small confetti for completing a single module
      confetti({
        particleCount: 50,
        spread: 40,
        origin: { y: 0.7 }
      });
    }

    onUpdateCourse({
      ...course,
      metadata: {
        ...course.metadata,
        progress,
        completed
      },
      modules: updatedModules
    });

    // Reset feedback state & prompt feedback modal
    setCompletedModuleTitle(activeModule.title);
    setFeedbackRating(0);
    setHoveredRating(0);
    setFeedbackTags([]);
    setFeedbackComment('');
    setFeedbackSubmitted(false);
    
    // Slight delay to allow completion animation to settle, then show feedback modal
    setTimeout(() => {
      setIsFeedbackModalOpen(true);
    }, 1000);
  };

  const handleToggleTag = (tag: string) => {
    setFeedbackTags(prev => 
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmitFeedback = async () => {
    if (feedbackRating === 0) return;

    try {
      const feedbackData = {
        userId: auth.currentUser?.uid || 'anonymous',
        userName: auth.currentUser?.displayName || 'Anonymous Student',
        userEmail: auth.currentUser?.email || 'anonymous@coursify.ai',
        courseId: course.id,
        courseTitle: course.metadata.title,
        moduleId: activeModule.id || `module-${activeModuleIndex}`,
        moduleTitle: completedModuleTitle || activeModule.title,
        rating: feedbackRating,
        tags: feedbackTags,
        comment: feedbackComment,
        createdAt: new Date().toISOString()
      };

      // Try writing to Firestore
      const feedbacksCol = collection(db, 'module_feedbacks');
      await addDoc(feedbacksCol, feedbackData);

      // Save locally to keep state
      const storedFeedbacks = localStorage.getItem('coursify_module_feedbacks');
      let localFeedbacksList = [];
      if (storedFeedbacks) {
        try {
          localFeedbacksList = JSON.parse(storedFeedbacks);
        } catch (e) {
          console.error(e);
        }
      }
      localFeedbacksList.push({
        courseId: course.id,
        moduleId: activeModule.id || `module-${activeModuleIndex}`,
        rating: feedbackRating,
        comment: feedbackComment,
        timestamp: new Date().toISOString()
      });
      localStorage.setItem('coursify_module_feedbacks', JSON.stringify(localFeedbacksList));

      setFeedbackSubmitted(true);
      setTimeout(() => {
        setIsFeedbackModalOpen(false);
      }, 1800);
    } catch (error) {
      console.warn('Firestore database save failed or offline. Logging feedback locally:', error);
      
      // Save locally as a fallback
      try {
        const storedFeedbacks = localStorage.getItem('coursify_module_feedbacks');
        let localFeedbacksList = [];
        if (storedFeedbacks) {
          localFeedbacksList = JSON.parse(storedFeedbacks);
        }
        localFeedbacksList.push({
          courseId: course.id,
          moduleId: activeModule.id || `module-${activeModuleIndex}`,
          rating: feedbackRating,
          comment: feedbackComment,
          timestamp: new Date().toISOString()
        });
        localStorage.setItem('coursify_module_feedbacks', JSON.stringify(localFeedbacksList));
      } catch (err) {
        console.error('Local Storage error saving fallback feedback:', err);
      }

      setFeedbackSubmitted(true);
      setTimeout(() => {
        setIsFeedbackModalOpen(false);
      }, 1800);
    }
  };

  // Quiz assessment answers handler
  const handleSelectOption = (idx: number) => {
    if (quizSubmitted) return;
    setSelectedOption(idx);
  };

  const handleSubmitAnswer = () => {
    if (selectedOption === null || quizSubmitted) return;

    const isCorrect = selectedOption === activeModule.quiz[currentQuizIndex].correctAnswer;
    if (isCorrect) {
      setQuizScore(prev => prev + 1);
    }
    setQuizSubmitted(true);
  };

  const handleNextQuizQuestion = () => {
    setSelectedOption(null);
    setQuizSubmitted(false);

    if (currentQuizIndex + 1 < activeModule.quiz.length) {
      setCurrentQuizIndex(prev => prev + 1);
    } else {
      setQuizFinished(true);
      // Trigger confetti if score is perfect!
      if (quizScore + (selectedOption === activeModule.quiz[currentQuizIndex].correctAnswer ? 1 : 0) === activeModule.quiz.length) {
        confetti({
          particleCount: 80,
          spread: 60,
          origin: { y: 0.6 }
        });
      }
    }
  };

  const handleResetQuiz = () => {
    setCurrentQuizIndex(0);
    setSelectedOption(null);
    setQuizSubmitted(false);
    setQuizScore(0);
    setQuizFinished(false);
  };

  const handleSelectModule = (index: number) => {
    setActiveModuleIndex(index);
    setActiveTab('lesson');
    handleResetQuiz();
  };

  return (
    <div id="course-viewer" className="w-full max-w-7xl mx-auto flex flex-col gap-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-stone-900 p-6 rounded-2xl border border-slate-100 dark:border-stone-800 shadow-sm transition-colors duration-200">
        <div className="flex items-center gap-3">
          <button
            onClick={onBackToLibrary}
            className="p-2 hover:bg-slate-50 dark:hover:bg-stone-800 border border-slate-200 dark:border-stone-700 rounded-xl text-slate-500 dark:text-stone-400 hover:text-slate-800 dark:hover:text-stone-100 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div>
            <span className="text-xs font-bold text-violet-600 dark:text-violet-400 uppercase tracking-widest block mb-0.5">ACTIVE WORKSPACE</span>
            <h1 className="text-xl font-extrabold text-slate-900 dark:text-stone-50 tracking-tight leading-none">{course.metadata.title}</h1>
          </div>
        </div>

        <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
          {/* Circular Progress Bar & Progress Stats */}
          <div className="flex items-center gap-3 bg-slate-50/50 dark:bg-stone-800/30 hover:bg-slate-50 dark:hover:bg-stone-800 py-1.5 px-3.5 rounded-2xl border border-slate-100 dark:border-stone-800 transition-all">
            {/* Dynamic Circular SVG */}
            <div className="relative flex items-center justify-center w-11 h-11 shrink-0">
              <svg className="w-full h-full transform -rotate-90">
                {/* Background track circle */}
                <circle
                  cx="22"
                  cy="22"
                  r={svgRadius}
                  className="stroke-slate-100 dark:stroke-stone-700 fill-none"
                  strokeWidth={svgStrokeWidth}
                />
                {/* Foreground animated progress circle */}
                <circle
                  cx="22"
                  cy="22"
                  r={svgRadius}
                  className="stroke-violet-600 fill-none transition-all duration-500 ease-out"
                  strokeWidth={svgStrokeWidth}
                  strokeDasharray={svgCircumference}
                  strokeDashoffset={svgStrokeDashoffset}
                  strokeLinecap="round"
                />
              </svg>
              {/* Central text indicator overlay */}
              <span className="absolute text-[9px] font-extrabold text-slate-700 dark:text-stone-300 font-mono">
                {computedProgressPercent}%
              </span>
            </div>

            <div className="text-right">
              <span className="text-[10px] text-slate-400 dark:text-stone-500 font-bold block uppercase tracking-wider leading-tight">Syllabus Progress</span>
              <span className="text-xs font-extrabold text-slate-700 dark:text-stone-300 leading-normal block">
                {completedModulesCount} of {totalModulesCount} Completed
              </span>
            </div>
          </div>

          {/* Download PDF button */}
          <button
            id="download-pdf-btn"
            onClick={() => downloadCoursePDF(course)}
            className="text-xs font-bold py-2.5 px-4 rounded-xl flex items-center gap-1.5 bg-white hover:bg-slate-50 dark:bg-stone-800 dark:hover:bg-stone-750 text-slate-700 dark:text-stone-200 border border-slate-200 dark:border-stone-700 shadow-sm transition-all hover:border-slate-300 dark:hover:border-stone-600 cursor-pointer"
            title="Download full course syllabus and material as a PDF"
          >
            <Download className="w-4 h-4 text-violet-600 dark:text-violet-400" />
            <span>Download PDF</span>
          </button>

          {/* Delete Course button */}
          {onDeleteCourse && (
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="text-xs font-bold py-2.5 px-4 rounded-xl flex items-center gap-1.5 bg-white hover:bg-red-50 dark:bg-stone-800 dark:hover:bg-red-950/20 text-red-600 dark:text-red-400 border border-slate-200 dark:border-stone-700 shadow-sm transition-all hover:border-red-200 dark:hover:border-red-900/40 cursor-pointer"
              title="Delete this course permanently"
            >
              <Trash2 className="w-4 h-4" />
              <span className="hidden sm:inline">Delete Course</span>
            </button>
          )}

          {/* Certificate unlock button */}
          {course.metadata.completed && (
            <button
              onClick={() => setActiveTab('certificate')}
              className={`text-xs font-bold py-2.5 px-4 rounded-xl flex items-center gap-1.5 transition-all shadow-md cursor-pointer ${
                activeTab === 'certificate'
                  ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-amber-500/10'
                  : 'bg-emerald-50 dark:bg-emerald-950/20 hover:bg-emerald-100 dark:hover:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 shadow-emerald-500/5 border border-emerald-200/50 dark:border-emerald-900/30'
              }`}
            >
              <Award className="w-4 h-4" />
              Claim Certificate
            </button>
          )}
        </div>
      </div>

      {/* Main body: Sidebar + Panel */}
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Left column: Syllabus sidebar */}
        <div className="w-full lg:w-1/4 bg-white dark:bg-stone-900 p-5 rounded-2xl border border-slate-100 dark:border-stone-800 shadow-sm flex flex-col gap-4 self-stretch transition-colors duration-200">
          <h3 className="text-xs font-extrabold text-slate-400 dark:text-stone-500 tracking-widest uppercase">Course Syllabus</h3>
          <div className="space-y-1">
            {course.modules.map((mod, idx) => (
              <button
                key={mod.id}
                onClick={() => handleSelectModule(idx)}
                className={`w-full text-left p-3.5 rounded-xl flex items-start gap-3 transition-all cursor-pointer ${
                  activeModuleIndex === idx
                    ? 'bg-violet-50 text-violet-900 dark:bg-violet-950/40 dark:text-violet-100 ring-1 ring-violet-100 dark:ring-violet-900/50'
                    : 'hover:bg-slate-50 dark:hover:bg-stone-800/50 text-slate-600 hover:text-slate-900 dark:text-stone-400 dark:hover:text-stone-200'
                }`}
              >
                <div className="shrink-0 mt-0.5">
                  {mod.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 fill-emerald-50 dark:fill-emerald-950/20" />
                  ) : (
                    <Circle className={`w-5 h-5 ${activeModuleIndex === idx ? 'text-violet-500' : 'text-slate-300 dark:text-stone-600'}`} />
                  )}
                </div>
                <div>
                  <div className="text-xs font-bold leading-tight block mb-0.5">Module {idx + 1}</div>
                  <div className={`text-xs font-extrabold line-clamp-2 ${activeModuleIndex === idx ? 'text-violet-950 dark:text-violet-300' : 'text-slate-800 dark:text-stone-200'}`}>
                    {mod.title}
                  </div>
                  <p className="text-[10px] text-slate-400 dark:text-stone-500 mt-1 line-clamp-1 leading-snug">{mod.summary}</p>
                </div>
              </button>
            ))}
          </div>

          {/* Pomodoro Focus Session Timer */}
          <div className="border-t border-slate-100/80 dark:border-stone-800 pt-4 mt-2 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-slate-700 dark:text-stone-300 flex items-center gap-1.5">
                <Timer className="w-4 h-4 text-violet-600 dark:text-violet-400 animate-pulse-subtle" />
                Focus Session
              </span>
              
              {/* Mute toggle button */}
              <button
                onClick={() => setAudioMuted(!audioMuted)}
                className="p-1 hover:bg-slate-50 dark:hover:bg-stone-850 rounded-lg text-slate-450 dark:text-stone-500 hover:text-slate-600 dark:hover:text-stone-300 transition-colors cursor-pointer"
                title={audioMuted ? 'Unmute alerts' : 'Mute alerts'}
              >
                {audioMuted ? (
                  <VolumeX className="w-3.5 h-3.5" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5" />
                )}
              </button>
            </div>

            {/* Mode selector pill switches */}
            <div className="grid grid-cols-3 gap-1 bg-slate-50 dark:bg-stone-850 p-1 rounded-xl border border-slate-100 dark:border-stone-800">
              <button
                onClick={() => handleModeChange('focus')}
                className={`py-1 text-[10px] font-bold rounded-lg transition-all cursor-pointer ${
                  pomodoroMode === 'focus'
                    ? 'bg-white dark:bg-stone-800 text-violet-600 dark:text-violet-400 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700 dark:text-stone-450 dark:hover:text-stone-300'
                }`}
              >
                Focus
              </button>
              <button
                onClick={() => handleModeChange('shortBreak')}
                className={`py-1 text-[10px] font-bold rounded-lg transition-all cursor-pointer ${
                  pomodoroMode === 'shortBreak'
                    ? 'bg-white dark:bg-stone-800 text-violet-600 dark:text-violet-400 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700 dark:text-stone-450 dark:hover:text-stone-300'
                }`}
              >
                Short
              </button>
              <button
                onClick={() => handleModeChange('longBreak')}
                className={`py-1 text-[10px] font-bold rounded-lg transition-all cursor-pointer ${
                  pomodoroMode === 'longBreak'
                    ? 'bg-white dark:bg-stone-800 text-violet-600 dark:text-violet-400 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700 dark:text-stone-450 dark:hover:text-stone-300'
                }`}
              >
                Long
              </button>
            </div>

            {/* Timer digits & Adjuster buttons */}
            <div className="bg-slate-50/50 dark:bg-stone-850/40 border border-slate-100 dark:border-stone-800/60 rounded-xl p-3 flex flex-col items-center justify-center gap-1.5 relative overflow-hidden">
              <div className="flex items-center gap-4">
                {/* Minute decreaser */}
                <button
                  onClick={() => adjustMinutes(-1)}
                  disabled={timerActive}
                  className="p-1 border border-slate-200 dark:border-stone-750 hover:bg-slate-50 dark:hover:bg-stone-800 rounded-lg text-slate-500 dark:text-stone-400 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-all"
                  title="Subtract 1 minute"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>

                {/* Clock numbers */}
                <span className="text-2xl font-bold font-mono tracking-wider text-slate-800 dark:text-stone-100 select-none">
                  {formatTime(timeLeft)}
                </span>

                {/* Minute increaser */}
                <button
                  onClick={() => adjustMinutes(1)}
                  disabled={timerActive}
                  className="p-1 border border-slate-200 dark:border-stone-750 hover:bg-slate-50 dark:hover:bg-stone-800 rounded-lg text-slate-500 dark:text-stone-400 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-all"
                  title="Add 1 minute"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Session completion feedback bar */}
              <div className="w-full h-1 bg-slate-100 dark:bg-stone-800 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-300 ${
                    pomodoroMode === 'focus' 
                      ? 'bg-gradient-to-r from-violet-500 to-indigo-500' 
                      : 'bg-gradient-to-r from-emerald-400 to-teal-500'
                  }`}
                  style={{ width: `${sessionDuration > 0 ? ((sessionDuration - timeLeft) / sessionDuration) * 100 : 0}%` }}
                />
              </div>

              {/* Start/Pause/Reset controller */}
              <div className="flex items-center gap-2 mt-1">
                <button
                  onClick={() => setTimerActive(!timerActive)}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center gap-1 transition-all cursor-pointer shadow-sm ${
                    timerActive
                      ? 'bg-amber-500 hover:bg-amber-600 text-white'
                      : 'bg-violet-600 hover:bg-violet-700 text-white'
                  }`}
                >
                  {timerActive ? (
                    <>
                      <Pause className="w-3 h-3 fill-white" /> Pause
                    </>
                  ) : (
                    <>
                      <Play className="w-3 h-3 fill-white animate-pulse" /> Start
                    </>
                  )}
                </button>

                <button
                  onClick={() => {
                    setTimerActive(false);
                    setTimeLeft(MODE_DURATIONS[pomodoroMode]);
                    setSessionDuration(MODE_DURATIONS[pomodoroMode]);
                  }}
                  className="p-1.5 border border-slate-200 dark:border-stone-700 hover:bg-slate-50 dark:hover:bg-stone-800 rounded-lg text-slate-500 dark:text-stone-400 transition-all cursor-pointer"
                  title="Reset timer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Total studied tracking feedback */}
            <div className="text-[10px] text-slate-400 dark:text-stone-500 flex flex-col gap-0.5 px-1 leading-normal">
              <div className="flex justify-between font-bold">
                <span>Module Study Time:</span>
                <span className="text-violet-600 dark:text-violet-400 font-mono">
                  {formatStudyTime(studyTimes[activeModule?.id] || 0)}
                </span>
              </div>
            </div>

            {/* Notification Alert Panel inside the timer */}
            <AnimatePresence>
              {sessionCompleteMsg && (
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  className="bg-violet-50 dark:bg-violet-950/20 border border-violet-100 dark:border-violet-900/30 p-2.5 rounded-xl text-[10px] font-bold text-violet-700 dark:text-violet-400 leading-normal"
                >
                  {sessionCompleteMsg}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="border-t border-slate-100/80 dark:border-stone-800 pt-4">
            <button
              onClick={() => setTutorOpen(true)}
              className="w-full py-3 px-4 bg-slate-950 hover:bg-slate-800 dark:bg-stone-850 dark:hover:bg-stone-800 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md"
            >
              <Bot className="w-4 h-4 text-violet-400" />
              Consult Private AI Tutor
            </button>
          </div>
        </div>

        {/* Right column: Tab viewer workspace */}
        <div className="flex-1 w-full bg-white dark:bg-stone-900 rounded-2xl border border-slate-100 dark:border-stone-800 shadow-sm overflow-hidden flex flex-col self-stretch transition-colors duration-200">
          {/* Tabs bar */}
          <div className="border-b border-slate-100 dark:border-stone-800 bg-slate-50/50 dark:bg-stone-905 px-6 pt-3 flex flex-wrap gap-2">
            <button
              onClick={() => setActiveTab('lesson')}
              className={`py-3 px-4 text-xs font-extrabold tracking-tight border-b-2 transition-all cursor-pointer ${
                activeTab === 'lesson'
                  ? 'border-violet-600 text-violet-600 dark:border-violet-400 dark:text-violet-400'
                  : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-stone-400 dark:hover:text-stone-200'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <BookOpen className="w-4 h-4" /> Module Lecture
              </div>
            </button>

             <button
              onClick={() => setActiveTab('video')}
              className={`py-3 px-4 text-xs font-extrabold tracking-tight border-b-2 transition-all cursor-pointer ${
                activeTab === 'video'
                  ? 'border-violet-600 text-violet-600 dark:border-violet-400 dark:text-violet-400'
                  : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-stone-400 dark:hover:text-stone-200'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <PlayCircle className="w-4 h-4 text-violet-500" /> Interactive Video
                <span className="ml-1 bg-gradient-to-r from-amber-400 to-amber-500 text-stone-900 text-[8px] font-extrabold px-1.5 py-0.5 rounded uppercase shadow-sm">Pro</span>
              </div>
            </button>

            {activeModule.quiz && activeModule.quiz.length > 0 && (
              <button
                onClick={() => {
                  setActiveTab('quiz');
                  handleResetQuiz();
                }}
                className={`py-3 px-4 text-xs font-extrabold tracking-tight border-b-2 transition-all cursor-pointer ${
                  activeTab === 'quiz'
                    ? 'border-violet-600 text-violet-600 dark:border-violet-400 dark:text-violet-400'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-stone-400 dark:hover:text-stone-200'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <HelpCircle className="w-4 h-4 text-violet-500" /> Concept Check ({activeModule.quiz.length})
                </div>
              </button>
            )}

             {activeModule.project && activeModule.project.prompt && (
              <button
                onClick={() => setActiveTab('project')}
                className={`py-3 px-4 text-xs font-extrabold tracking-tight border-b-2 transition-all cursor-pointer ${
                  activeTab === 'project'
                    ? 'border-violet-600 text-violet-600 dark:border-violet-400 dark:text-violet-400'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-stone-400 dark:hover:text-stone-200'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <Code className="w-4 h-4 text-violet-500" /> Lab Challenge
                </div>
              </button>
            )}

            {course.metadata.completed && (
              <button
                onClick={() => setActiveTab('certificate')}
                className={`py-3 px-4 text-xs font-extrabold tracking-tight border-b-2 transition-all cursor-pointer ${
                  activeTab === 'certificate'
                    ? 'border-amber-500 text-amber-600 dark:border-amber-400 dark:text-amber-400'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-stone-400 dark:hover:text-stone-200'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-amber-500" /> Certificate
                </div>
              </button>
            )}
          </div>

          {/* Active Tab Panel Content */}
          <div className="p-6 flex-1 flex flex-col justify-between min-h-[400px]">
            {/* Case 1: Course Certificate */}
            {activeTab === 'certificate' && (
              <Certificate course={course} />
            )}

            {/* Case 1.5: Interactive Video Code Walkthrough */}
            {activeTab === 'video' && (
              <InteractiveVideoPlayer
                moduleTitle={activeModule.title}
                markdownContent={activeModule.content}
                isPremium={isPremium}
                onUpgradeClick={onUpgradeClick}
              />
            )}

            {/* Case 2: Lesson Content */}
            {activeTab === 'lesson' && (
              <div className="space-y-6">
                <div className="prose prose-slate max-w-none">
                  <div className="markdown-body">
                    <Markdown>{activeModule.content}</Markdown>
                  </div>
                </div>

                <div className="border-t border-slate-100 dark:border-stone-800 pt-6 mt-8 flex flex-col sm:flex-row justify-between items-center gap-4 bg-slate-50/50 dark:bg-stone-850/50 p-4 rounded-xl border border-slate-100/50 dark:border-stone-800/50">
                  <div className="flex items-center gap-2 text-slate-500 dark:text-stone-400 text-xs">
                    <Check className="w-5 h-5 text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800 rounded-full p-0.5" />
                    <span>Finished reading this module? Check your understanding or mark complete.</span>
                  </div>

                  <div className="flex items-center gap-3">
                    {activeModule.quiz && activeModule.quiz.length > 0 && (
                      <button
                        onClick={() => setActiveTab('quiz')}
                        className="text-xs bg-white dark:bg-stone-800 hover:bg-slate-50 dark:hover:bg-stone-750 text-slate-700 dark:text-stone-300 font-bold py-2.5 px-4 rounded-xl border border-slate-200 dark:border-stone-700 shadow-sm cursor-pointer"
                      >
                        Start Concept Quiz
                      </button>
                    )}

                    <button
                      disabled={activeModule.completed}
                      onClick={handleMarkModuleComplete}
                      className={`text-xs font-bold py-2.5 px-5 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer ${
                        activeModule.completed
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400 cursor-not-allowed border border-emerald-100 dark:border-emerald-900/30'
                          : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-500/10'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      {activeModule.completed ? 'Module Completed!' : 'Mark Module Completed'}
                    </button>

                    {activeModule.completed && activeModule.quiz && activeModule.quiz.length > 0 && (
                      <button
                        onClick={handleStartPopUpQuiz}
                        className="text-xs bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white font-extrabold py-2.5 px-5 rounded-xl flex items-center gap-1.5 shadow-md shadow-violet-500/20 transition-all cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0"
                      >
                        <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
                        <span>Quiz Mode</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Case 3: Concept Quizzes */}
            {activeTab === 'quiz' && (
              <div className="space-y-6">
                {!quizFinished ? (
                  <div className="max-w-2xl mx-auto space-y-6">
                    {/* Header */}
                    <div className="flex justify-between items-center text-xs text-slate-400 dark:text-stone-500 font-bold">
                      <span>QUESTION {currentQuizIndex + 1} OF {activeModule.quiz.length}</span>
                      <span className="text-violet-600 dark:text-violet-400">QUIZ SCORE: {quizScore}</span>
                    </div>

                    {/* Question text */}
                    <h3 className="text-base font-bold text-slate-800 dark:text-stone-150 leading-snug bg-slate-50 dark:bg-stone-855 p-4 rounded-xl border border-slate-100 dark:border-stone-800">
                      {activeModule.quiz[currentQuizIndex].question}
                    </h3>

                    {/* Options list */}
                    <div className="space-y-2.5">
                      {activeModule.quiz[currentQuizIndex].options.map((opt, oIdx) => {
                        const isSelected = selectedOption === oIdx;
                        const isCorrect = oIdx === activeModule.quiz[currentQuizIndex].correctAnswer;
                        
                        let optionStyle = 'border-slate-200 dark:border-stone-800 bg-white dark:bg-stone-850 hover:border-slate-300 dark:hover:border-stone-700 hover:bg-slate-50/50 dark:hover:bg-stone-800/50 text-slate-700 dark:text-stone-300';
                        if (isSelected && !quizSubmitted) {
                          optionStyle = 'border-violet-500 dark:border-violet-400 bg-violet-50/50 dark:bg-violet-950/20 ring-2 ring-violet-500/10 text-violet-900 dark:text-violet-200';
                        }
                        if (quizSubmitted) {
                          if (isCorrect) {
                            optionStyle = 'border-emerald-500 dark:border-emerald-600 bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-900 dark:text-emerald-200 ring-2 ring-emerald-500/10';
                          } else if (isSelected) {
                            optionStyle = 'border-red-500 dark:border-red-600 bg-red-50/50 dark:bg-red-950/20 text-red-900 dark:text-red-200 ring-2 ring-red-500/10';
                          } else {
                            optionStyle = 'border-slate-100 dark:border-stone-900 bg-white dark:bg-stone-850 opacity-40 text-slate-400 dark:text-stone-500';
                          }
                        }

                        return (
                          <button
                            key={oIdx}
                            disabled={quizSubmitted}
                            onClick={() => handleSelectOption(oIdx)}
                            className={`w-full text-left p-3.5 rounded-xl border flex items-center justify-between text-xs font-semibold leading-relaxed transition-all cursor-pointer ${optionStyle}`}
                          >
                            <span>{opt}</span>
                            {quizSubmitted && isCorrect && <span className="text-emerald-600 dark:text-emerald-400 text-[10px] font-extrabold bg-emerald-100/50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-md">CORRECT</span>}
                            {quizSubmitted && isSelected && !isCorrect && <span className="text-red-600 dark:text-red-400 text-[10px] font-extrabold bg-red-100/50 dark:bg-red-950/40 px-2 py-0.5 rounded-md">INCORRECT</span>}
                          </button>
                        );
                      })}
                    </div>

                    {/* Submit / Next navigation */}
                    <div className="pt-4 border-t border-slate-100 flex justify-end">
                      {!quizSubmitted ? (
                        <button
                          disabled={selectedOption === null}
                          onClick={handleSubmitAnswer}
                          className="bg-violet-600 hover:bg-violet-700 disabled:bg-slate-100 dark:disabled:bg-stone-800 text-white disabled:text-slate-400 dark:disabled:text-stone-600 font-bold py-2.5 px-6 rounded-xl shadow-md disabled:shadow-none transition-all cursor-pointer text-xs"
                        >
                          Submit Answer
                        </button>
                      ) : (
                        <button
                          onClick={handleNextQuizQuestion}
                          className="bg-violet-600 hover:bg-violet-700 text-white font-bold py-2.5 px-6 rounded-xl shadow-md transition-all flex items-center gap-1 cursor-pointer text-xs"
                        >
                          {currentQuizIndex + 1 < activeModule.quiz.length ? 'Next Question' : 'Finish Quiz'}
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    {/* Explanation */}
                    {quizSubmitted && (
                      <div className="p-4 bg-slate-50 dark:bg-stone-850 border border-slate-100 dark:border-stone-800 rounded-xl space-y-1">
                        <span className="text-[10px] font-bold text-slate-400 dark:text-stone-500 block uppercase">Pedagogical Explanation</span>
                        <p className="text-xs text-slate-600 dark:text-stone-300 leading-relaxed font-medium">
                          {activeModule.quiz[currentQuizIndex].explanation}
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="max-w-md mx-auto text-center py-8 space-y-6">
                    <div className="w-16 h-16 bg-violet-50 dark:bg-violet-950/20 text-violet-600 dark:text-violet-400 rounded-full flex items-center justify-center mx-auto shadow-sm">
                      <HelpCircle className="w-8 h-8" />
                    </div>

                    <div>
                      <h3 className="text-xl font-bold text-slate-800 dark:text-stone-100">Assessment Complete!</h3>
                      <p className="text-slate-500 dark:text-stone-400 text-xs mt-1 leading-relaxed">
                        You scored <span className="font-extrabold text-slate-700 dark:text-stone-200">{quizScore} out of {activeModule.quiz.length}</span> correct answers on this module's concept check.
                      </p>
                    </div>

                    <div className="p-4 bg-slate-50/50 dark:bg-stone-850/50 rounded-xl border border-slate-100 dark:border-stone-800 text-left space-y-2">
                      <span className="text-[10px] font-bold text-slate-400 dark:text-stone-500 uppercase tracking-wider block">Recommended Study Action</span>
                      {quizScore === activeModule.quiz.length ? (
                        <p className="text-xs text-slate-600 dark:text-stone-300 font-medium">
                          🎖️ Perfect score! You have a bulletproof grasp of this topic. Feel free to mark this module as completed and move onto the next.
                        </p>
                      ) : (
                        <p className="text-xs text-slate-600 dark:text-stone-300 font-medium">
                          💡 Good attempt! We recommend reviewing the lesson material once more or asking your AI Tutor to clarify any concepts you missed before proceeding.
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-3 justify-center pt-2">
                      <button
                        onClick={handleResetQuiz}
                        className="text-xs bg-white dark:bg-stone-800 hover:bg-slate-50 dark:hover:bg-stone-750 text-slate-700 dark:text-stone-300 font-bold py-2.5 px-4 rounded-xl border border-slate-200 dark:border-stone-700 shadow-sm cursor-pointer"
                      >
                        Retake Quiz
                      </button>

                      <button
                        onClick={() => {
                          setActiveTab('lesson');
                          if (!activeModule.completed) {
                            handleMarkModuleComplete();
                          }
                        }}
                        className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-5 rounded-xl shadow-md shadow-emerald-500/10 cursor-pointer"
                      >
                        Mark Completed & Return
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Case 4: Applied mini-project challenge */}
            {activeTab === 'project' && (
              <div className="max-w-2xl mx-auto space-y-6 py-2">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2.5 bg-violet-50 dark:bg-violet-950/30 text-violet-600 dark:text-violet-400 rounded-xl border border-violet-100 dark:border-violet-900/50">
                    <Code className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-800 dark:text-stone-100">{activeModule.project.title}</h3>
                    <p className="text-slate-400 dark:text-stone-400 text-xs">A hands-on challenge to apply what you have just learned.</p>
                  </div>
                </div>

                <div className="bg-slate-50 dark:bg-stone-850 p-5 rounded-xl border border-slate-100 dark:border-stone-800 space-y-2.5">
                  <span className="text-[10px] font-bold text-slate-400 dark:text-stone-500 uppercase tracking-wider block">Project Instructions</span>
                  <p className="text-xs text-slate-700 dark:text-stone-300 leading-relaxed font-semibold whitespace-pre-line">
                    {activeModule.project.prompt}
                  </p>
                </div>

                {activeModule.project.hints && activeModule.project.hints.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-slate-700 dark:text-stone-300 flex items-center gap-1.5">
                      💡 Project Hints & Steps
                    </span>
                    <ul className="space-y-1.5 pl-5 list-decimal text-xs text-slate-600 dark:text-stone-400 font-medium leading-relaxed">
                      {activeModule.project.hints.map((hint, hIdx) => (
                        <li key={hIdx}>{hint}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="border-t border-slate-100 dark:border-stone-800 pt-6 mt-8 flex justify-between items-center bg-violet-50/20 dark:bg-violet-950/10 p-4 rounded-xl border border-slate-100 dark:border-stone-800">
                  <span className="text-xs text-slate-500 dark:text-stone-400 font-medium">Have you finished the lab? Lock in your progress!</span>
                  <button
                    onClick={() => {
                      confetti({ particleCount: 50, spread: 30, origin: { y: 0.7 } });
                      if (!activeModule.completed) {
                        handleMarkModuleComplete();
                      }
                      setActiveTab('lesson');
                    }}
                    className="text-xs bg-violet-600 hover:bg-violet-700 text-white font-extrabold py-2 px-4 rounded-xl shadow-sm cursor-pointer"
                  >
                    Challenge Completed
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>

      {/* Embedded Floating Tutor Trigger & sliding panel */}
      <AITutor
        activeModuleTitle={activeModule.title}
        activeModuleContent={activeModule.content}
        isOpen={tutorOpen}
        onClose={() => setTutorOpen(false)}
      />

      {/* Quick floating assistance bubble */}
      {!tutorOpen && (
        <button
          onClick={() => setTutorOpen(true)}
          className="fixed right-6 bottom-6 p-4 bg-stone-900 hover:bg-stone-800 dark:bg-stone-800 dark:hover:bg-stone-700 text-white rounded-full shadow-2xl flex items-center gap-2 hover:scale-105 active:scale-95 transition-all cursor-pointer z-40 border border-stone-800 dark:border-stone-700"
        >
          <Bot className="w-5 h-5 text-violet-400 animate-pulse" />
          <span className="text-xs font-bold tracking-tight pr-1">Ask AI Tutor</span>
        </button>
      )}

      {/* Quick Quiz Pop-up Modal (Quiz Mode) */}
      <AnimatePresence>
        {isPopUpQuizOpen && activeModule.quiz && activeModule.quiz.length > 0 && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 dark:bg-black/80 backdrop-blur-sm animate-fadeIn">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 350 }}
              className="w-full max-w-xl bg-white dark:bg-stone-900 border border-slate-150 dark:border-stone-800 rounded-2xl shadow-2xl overflow-hidden relative flex flex-col max-h-[90vh]"
            >
              {/* Modal Header */}
              <div className="p-5 border-b border-slate-100 dark:border-stone-800 flex justify-between items-center bg-slate-50/50 dark:bg-stone-850/20">
                <div>
                  <span className="text-[10px] font-extrabold text-violet-600 dark:text-violet-400 uppercase tracking-widest block mb-0.5">Quick Concept Challenge</span>
                  <h4 className="text-sm font-bold text-slate-800 dark:text-stone-150 line-clamp-1">{activeModule.title}</h4>
                </div>
                <button
                  onClick={() => setIsPopUpQuizOpen(false)}
                  className="p-1.5 hover:bg-slate-100 dark:hover:bg-stone-800 rounded-lg text-slate-400 dark:text-stone-500 hover:text-slate-600 dark:hover:text-stone-300 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Progress Indicator */}
              {!popUpFinished && (
                <div className="w-full bg-slate-100 dark:bg-stone-800 h-1">
                  <div 
                    className="bg-gradient-to-r from-violet-500 to-indigo-500 h-full transition-all duration-300"
                    style={{ width: `${((popUpCurrentIndex + (popUpSubmitted ? 1 : 0)) / activeModule.quiz.length) * 100}%` }}
                  />
                </div>
              )}

              {/* Modal Body */}
              <div className="p-6 overflow-y-auto flex-1 space-y-5">
                {!popUpFinished ? (
                  <div className="space-y-5">
                    {/* Header */}
                    <div className="flex justify-between items-center text-[10px] text-slate-400 dark:text-stone-500 font-bold">
                      <span>QUESTION {popUpCurrentIndex + 1} OF {activeModule.quiz.length}</span>
                      <span className="text-violet-600 dark:text-violet-400">SCORE: {popUpScore}</span>
                    </div>

                    {/* Question text */}
                    <h3 className="text-sm font-bold text-slate-800 dark:text-stone-100 leading-snug bg-slate-50 dark:bg-stone-850/40 p-4 rounded-xl border border-slate-100 dark:border-stone-800">
                      {activeModule.quiz[popUpCurrentIndex].question}
                    </h3>

                    {/* Options list */}
                    <div className="space-y-2">
                      {activeModule.quiz[popUpCurrentIndex].options.map((opt, oIdx) => {
                        const isSelected = popUpSelectedOption === oIdx;
                        const isCorrect = oIdx === activeModule.quiz[popUpCurrentIndex].correctAnswer;
                        
                        let optionStyle = 'border-slate-200 dark:border-stone-800 bg-white dark:bg-stone-850 hover:border-slate-300 dark:hover:border-stone-700 hover:bg-slate-50/50 dark:hover:bg-stone-800/50 text-slate-700 dark:text-stone-300';
                        if (isSelected && !popUpSubmitted) {
                          optionStyle = 'border-violet-500 dark:border-violet-400 bg-violet-50/30 dark:bg-violet-950/20 ring-2 ring-violet-500/10 text-violet-900 dark:text-violet-200';
                        }
                        if (popUpSubmitted) {
                          if (isCorrect) {
                            optionStyle = 'border-emerald-500 dark:border-emerald-600 bg-emerald-50/30 dark:bg-emerald-950/20 text-emerald-900 dark:text-emerald-200 ring-2 ring-emerald-500/10';
                          } else if (isSelected) {
                            optionStyle = 'border-red-500 dark:border-red-600 bg-red-50/30 dark:bg-red-950/20 text-red-900 dark:text-red-200 ring-2 ring-red-500/10';
                          } else {
                            optionStyle = 'border-slate-100 dark:border-stone-900 bg-white dark:bg-stone-850 opacity-40 text-slate-400 dark:text-stone-500';
                          }
                        }

                        return (
                          <button
                            key={oIdx}
                            disabled={popUpSubmitted}
                            onClick={() => handlePopUpSelectOption(oIdx)}
                            className={`w-full text-left p-3 rounded-xl border flex items-center justify-between text-xs font-semibold leading-relaxed transition-all cursor-pointer ${optionStyle}`}
                          >
                            <span>{opt}</span>
                            {popUpSubmitted && isCorrect && <span className="text-emerald-600 dark:text-emerald-400 text-[9px] font-extrabold bg-emerald-100/50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-md">CORRECT</span>}
                            {popUpSubmitted && isSelected && !isCorrect && <span className="text-red-600 dark:text-red-400 text-[9px] font-extrabold bg-red-100/50 dark:bg-red-950/40 px-2 py-0.5 rounded-md">INCORRECT</span>}
                          </button>
                        );
                      })}
                    </div>

                    {/* Explanation */}
                    {popUpSubmitted && (
                      <div className="p-3.5 bg-slate-50 dark:bg-stone-850 border border-slate-100 dark:border-stone-800 rounded-xl space-y-1">
                        <span className="text-[9px] font-bold text-slate-400 dark:text-stone-500 block uppercase">Pedagogical Explanation</span>
                        <p className="text-xs text-slate-600 dark:text-stone-300 leading-relaxed font-medium">
                          {activeModule.quiz[popUpCurrentIndex].explanation}
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-6 space-y-5">
                    <div className="w-14 h-14 bg-gradient-to-tr from-amber-400 to-amber-500 text-stone-950 rounded-full flex items-center justify-center mx-auto shadow-md">
                      <Trophy className="w-7 h-7 text-stone-950" />
                    </div>

                    <div>
                      <h3 className="text-base font-extrabold text-slate-800 dark:text-stone-100">Pop-up Quiz Completed!</h3>
                      <p className="text-slate-500 dark:text-stone-400 text-xs mt-1 leading-relaxed">
                        You scored <span className="font-extrabold text-slate-700 dark:text-stone-200">{popUpScore} out of {activeModule.quiz.length}</span> correct answers.
                      </p>
                    </div>

                    <div className="p-3.5 bg-slate-50/50 dark:bg-stone-850/50 rounded-xl border border-slate-100 dark:border-stone-800 text-left space-y-1">
                      <span className="text-[9px] font-bold text-slate-400 dark:text-stone-500 uppercase tracking-wider block">Feedback</span>
                      {popUpScore === activeModule.quiz.length ? (
                        <p className="text-xs text-slate-600 dark:text-stone-300 font-medium">
                          🎖️ Incredible! A perfect score confirms you have complete mastery over this module's topics. Keep up the high standard!
                        </p>
                      ) : (
                        <p className="text-xs text-slate-600 dark:text-stone-300 font-medium">
                          💡 Well played! Take a look at the concept checks again, or use the AI Tutor to ask questions on the areas you found challenging.
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="p-4 border-t border-slate-100 dark:border-stone-800 bg-slate-50/50 dark:bg-stone-850/10 flex justify-end gap-2.5">
                {!popUpFinished ? (
                  <>
                    {!popUpSubmitted ? (
                      <button
                        disabled={popUpSelectedOption === null}
                        onClick={handlePopUpSubmitAnswer}
                        className="bg-violet-600 hover:bg-violet-700 disabled:bg-slate-100 dark:disabled:bg-stone-800 text-white disabled:text-slate-400 dark:disabled:text-stone-600 font-bold py-2 px-5 rounded-xl shadow-sm disabled:shadow-none transition-all cursor-pointer text-xs"
                      >
                        Submit Answer
                      </button>
                    ) : (
                      <button
                        onClick={handlePopUpNextQuestion}
                        className="bg-violet-600 hover:bg-violet-700 text-white font-bold py-2 px-5 rounded-xl shadow-sm transition-all flex items-center gap-1 cursor-pointer text-xs"
                      >
                        {popUpCurrentIndex + 1 < activeModule.quiz.length ? 'Next Question' : 'Finish Quiz'}
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    )}
                  </>
                ) : (
                  <>
                    <button
                      onClick={handleStartPopUpQuiz}
                      className="text-xs bg-white dark:bg-stone-850 hover:bg-slate-50 dark:hover:bg-stone-800 text-slate-700 dark:text-stone-300 font-bold py-2 px-4 rounded-xl border border-slate-200 dark:border-stone-700 shadow-sm cursor-pointer transition-all"
                    >
                      Retake Quiz
                    </button>
                    <button
                      onClick={() => setIsPopUpQuizOpen(false)}
                      className="text-xs bg-slate-900 hover:bg-slate-800 dark:bg-stone-800 dark:hover:bg-stone-700 text-white font-bold py-2 px-5 rounded-xl shadow-md cursor-pointer transition-all"
                    >
                      Close Quiz Mode
                    </button>
                  </>
                )}
              </div>
            </motion.div>
          </div>
        )}

        {isFeedbackModalOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs">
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
                  <div className="w-8 h-8 rounded-xl bg-violet-100 dark:bg-violet-950/45 flex items-center justify-center text-violet-600 dark:text-violet-400">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-slate-950 dark:text-white">Module Feedback</h3>
                    <p className="text-[11px] text-slate-400 dark:text-stone-450">Help improve your AI-learning paths</p>
                  </div>
                </div>
                {!feedbackSubmitted && (
                  <button
                    onClick={() => setIsFeedbackModalOpen(false)}
                    className="p-1.5 hover:bg-slate-50 dark:hover:bg-stone-800 rounded-lg text-slate-400 hover:text-slate-600 dark:text-stone-500 dark:hover:text-stone-300 transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {feedbackSubmitted ? (
                <div className="flex flex-col items-center justify-center py-6 text-center space-y-3">
                  <motion.div
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 200, damping: 15 }}
                    className="w-16 h-16 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center shadow-inner border border-emerald-100 dark:border-emerald-900"
                  >
                    <Check className="w-8 h-8 stroke-[3]" />
                  </motion.div>
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Thank You!</h3>
                    <p className="text-xs text-slate-500 dark:text-stone-400 mt-1">
                      Your feedback has been recorded. This will optimize future curriculum modules.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 dark:text-stone-500 block uppercase tracking-wider mb-1">
                      HOW WAS THE CONTENT FOR:
                    </span>
                    <h4 className="text-xs font-extrabold text-slate-800 dark:text-stone-200 line-clamp-1 bg-slate-50 dark:bg-stone-850 p-2.5 rounded-xl border border-slate-100 dark:border-stone-800/60">
                      "{completedModuleTitle}"
                    </h4>
                  </div>

                  {/* Star Rating Selector */}
                  <div className="space-y-2">
                    <span className="text-[10px] font-bold text-slate-400 dark:text-stone-500 block uppercase tracking-wider">
                      RATE CONTENT QUALITY:
                    </span>
                    <div className="flex justify-center items-center gap-1.5 py-2">
                      {[1, 2, 3, 4, 5].map((star) => {
                        const isFilled = star <= (hoveredRating || feedbackRating);
                        return (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setFeedbackRating(star)}
                            onMouseEnter={() => setHoveredRating(star)}
                            onMouseLeave={() => setHoveredRating(0)}
                            className="p-1 hover:scale-110 active:scale-95 transition-all text-amber-400 hover:text-amber-500 cursor-pointer"
                          >
                            <Star
                              className="w-8 h-8 transition-colors"
                              fill={isFilled ? "currentColor" : "none"}
                              strokeWidth={Star ? 2 : undefined}
                            />
                          </button>
                        );
                      })}
                    </div>
                    {feedbackRating > 0 && (
                      <span className="text-[11px] font-semibold text-center block text-slate-500 dark:text-stone-400 animate-pulse">
                        {feedbackRating === 1 && "⭐ Needs Improvement"}
                        {feedbackRating === 2 && "⭐⭐ Fair Content"}
                        {feedbackRating === 3 && "⭐⭐⭐ Good Material"}
                        {feedbackRating === 4 && "⭐⭐⭐⭐ Very Informative"}
                        {feedbackRating === 5 && "⭐⭐⭐⭐⭐ Outstanding!"}
                      </span>
                    )}
                  </div>

                  {/* Feedback Tags */}
                  <div className="space-y-2">
                    <span className="text-[10px] font-bold text-slate-400 dark:text-stone-500 block uppercase tracking-wider">
                      WHAT BEST DESCRIBES THIS LESSON? (OPTIONAL)
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        "Clear explanations",
                        "Highly thorough",
                        "Too complex",
                        "Great quizzes",
                        "Needs more code examples",
                        "Accurate & engaging"
                      ].map((tag) => {
                        const isSelected = feedbackTags.includes(tag);
                        return (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => handleToggleTag(tag)}
                            className={`text-[10px] font-bold px-2.5 py-1.5 rounded-lg border transition-all cursor-pointer ${
                              isSelected
                                ? "bg-violet-600 border-violet-600 text-white shadow-sm"
                                : "bg-slate-50 hover:bg-slate-100 dark:bg-stone-850 dark:hover:bg-stone-800 border-slate-200 dark:border-stone-800 text-slate-600 dark:text-stone-400"
                            }`}
                          >
                            {tag}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Optional Text Comment */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold text-slate-400 dark:text-stone-500 block uppercase tracking-wider">
                      ANY ADDITIONAL NOTES? (OPTIONAL)
                    </span>
                    <textarea
                      rows={3}
                      value={feedbackComment}
                      onChange={(e) => setFeedbackComment(e.target.value)}
                      placeholder="e.g. Could explain recursion deeper, loved the summary cheat-sheet!"
                      className="w-full text-xs font-semibold p-3 bg-slate-50 dark:bg-stone-850 rounded-xl border border-slate-200 dark:border-stone-800 text-slate-800 dark:text-stone-200 placeholder-slate-400 dark:placeholder-stone-550 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 resize-none transition-colors"
                    />
                  </div>

                  {/* Actions */}
                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsFeedbackModalOpen(false)}
                      className="flex-1 py-2.5 px-4 bg-slate-100 hover:bg-slate-200 dark:bg-stone-800 dark:hover:bg-stone-750 text-slate-700 dark:text-stone-200 rounded-xl text-xs font-extrabold transition-all cursor-pointer border border-slate-200/50 dark:border-stone-700/50 text-center"
                    >
                      Skip
                    </button>
                    <button
                      type="button"
                      disabled={feedbackRating === 0}
                      onClick={handleSubmitFeedback}
                      className="flex-1 py-2.5 px-4 bg-violet-600 hover:bg-violet-700 disabled:bg-slate-100 dark:disabled:bg-stone-800 text-white disabled:text-slate-400 dark:disabled:text-stone-600 rounded-xl text-xs font-black transition-all cursor-pointer text-center shadow-md shadow-violet-600/10 hover:shadow-lg disabled:shadow-none"
                    >
                      Submit Feedback
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}

        {showDeleteConfirm && onDeleteCourse && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs">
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
                  onClick={() => setShowDeleteConfirm(false)}
                  className="p-1.5 hover:bg-slate-50 dark:hover:bg-stone-800 rounded-lg text-slate-400 hover:text-slate-600 dark:text-stone-500 dark:hover:text-stone-300 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Content body */}
              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-700 dark:text-stone-300">
                  Are you sure you want to delete <span className="text-red-600 dark:text-red-400 font-extrabold">"{course.metadata.title}"</span>?
                </p>
                <p className="text-[11px] text-slate-450 dark:text-stone-450 leading-relaxed font-medium">
                  By deleting this course, you will lose all progress, saved Pomodoro focus hours, completed quizzes, and interactive reward progress. It will be removed from your local profile and synced cloud library.
                </p>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 py-2.5 px-4 bg-slate-100 hover:bg-slate-200 dark:bg-stone-800 dark:hover:bg-stone-750 text-slate-700 dark:text-stone-200 rounded-xl text-xs font-extrabold transition-all cursor-pointer border border-slate-200/50 dark:border-stone-700/50 text-center"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    onDeleteCourse(course.id);
                    setShowDeleteConfirm(false);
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
