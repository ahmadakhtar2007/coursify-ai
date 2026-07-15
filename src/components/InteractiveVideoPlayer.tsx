import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, Pause, RotateCcw, Volume2, ListVideo, Terminal, Sparkles, 
  Laptop, Server, Database, Cpu, Radio, Mic, MicOff, Sparkle, User, Smartphone, RefreshCw,
  CheckCircle2
} from 'lucide-react';

interface InteractiveVideoPlayerProps {
  moduleTitle: string;
  markdownContent: string;
  isPremium: boolean;
  onUpgradeClick: () => void;
}

interface Chapter {
  id: string;
  title: string;
  timestamp: string;
  seconds: number;
}

interface CodeSnippet {
  id: string;
  chapterId: string;
  title: string;
  code: string;
  explanation: string;
}

interface NarrativeSet {
  en: string[];
  roman: string[];
}

// Generates highly-detailed, informative multi-sentence narratives in both English and Roman Urdu/Hindi
function getChapterNarrativeDetail(chapterTitle: string, moduleTitle: string): NarrativeSet {
  const cleanTitle = chapterTitle.toLowerCase();
  
  if (cleanTitle.includes('intro') || cleanTitle.includes('overview') || cleanTitle.includes('concept')) {
    return {
      en: [
        `Welcome to this specialized lecture on ${moduleTitle}. Today, we will establish the fundamental structural blueprint.`,
        `Our primary objective is to break down this complex system into digestible, decoupled architectural components.`,
        `Take a close look at the live code terminal on the right. We have initialized the starter boilerplate for your inspection.`,
        `By studying these core design patterns, you will learn to build memory-safe, reliable frameworks suited for scale.`
      ],
      roman: [
        `Coursify AI Lecture me khushamdeed! Aaj hum ${moduleTitle} ke buniyaadi rules aur architecture ko samjhenge.`,
        `Hamara maqsad is mushkil system ko asan aur chote chote modules me break down karna hai taake aap asani se samajh sakein.`,
        `Right side par bane code terminal par dhyan dein. Wahan humne live starter program aur variables set kar diye hain.`,
        `Is core chapter ko seekhne ke baad, aap bohot hi premium aur high-performance web systems likhne ke kabil ho jayenge.`
      ]
    };
  }
  if (cleanTitle.includes('database') || cleanTitle.includes('sql') || cleanTitle.includes('data') || cleanTitle.includes('storage')) {
    return {
      en: [
        `Let us now explore structured data persistence. Relational databases are critical for enforcing strict transactional integrity.`,
        `We declare explicit columns, map primary and foreign keys, and enforce constraints to keep records perfectly uniform.`,
        `Observe the database storage engine in the simulation board. You can see data packets writing smoothly into structured tables.`,
        `Maintaining indexed lookups prevents database choke points, ensuring query responses resolve within milliseconds.`
      ],
      roman: [
        `Chaliye ab baat karte hain structured database persistence aur storage ki. Yeh hamare system ka dimag hota hai.`,
        `Hum table columns aur key relationships ko define karte hain taake hamara sara data hamesha secure aur organized rahe.`,
        `Active visualizer board ko dekhein: client-side transactions database records ki tarah automatic save ho rahi hain.`,
        `Database queries ko fast banane ke liye index mappings zaroori hain, taake heavy load par bhi app slow na ho.`
      ]
    };
  }
  if (cleanTitle.includes('api') || cleanTitle.includes('fetch') || cleanTitle.includes('network') || cleanTitle.includes('server') || cleanTitle.includes('http')) {
    return {
      en: [
        `Now, let us examine asynchronous network communication. We transmit state updates as JSON payloads over secure HTTP.`,
        `We construct network requests using fetch or axios, wrapped inside error-resilient try-catch execution guards.`,
        `In our active presentation wire, watch how request packets leave the client interface, resolve on the server, and return.`,
        `Properly handling HTTP status codes, like 200 for success or 500 for failures, makes your software robust against drops.`
      ],
      roman: [
        `Ab hum seekhenge asynchronous network communication ke baare me. Hum secure HTTP API calls ke zariye data bhejte hain.`,
        `Hum code me try-catch blocks aur async-await standards use karte hain taake network errors par app crash na ho.`,
        `Screen ke center me connection wire par dhyan dein: request packets client se nikal kar server par resolve ho kar wapas aa rahe hain.`,
        `Success (200 OK) ya Failure codes ko handle karna seekhein taake user experience me kabhi koi rukawat na aaye.`
      ]
    };
  }
  if (cleanTitle.includes('react') || cleanTitle.includes('component') || cleanTitle.includes('state') || cleanTitle.includes('hook') || cleanTitle.includes('ui')) {
    return {
      en: [
        `Welcome to the state management layer. Modern user interfaces are rendered using dynamic Virtual DOM reconciliation.`,
        `Whenever state changes, the hook forces the component tree to re-evaluate and apply targeted UI paint instructions.`,
        `Study the parent-child state pipeline on the display. Props flow downwards, while interactive actions trigger callbacks up.`,
        `We must carefully manage side effects and avoid updating state directly to prevent memory leaks and infinite re-renders.`
      ],
      roman: [
        `State management section me aapka khushamdeed! Modern applications react-state aur virtual DOM trees ka istemal karti hain.`,
        `Jab bhi hum click ya input se state update karte hain, react framework auto-reconciliation ke zariye screen refresh karta hai.`,
        `Syllabus component tree ko dekhein: properties hamesha top-down flow karti hain aur events upar ki taraf trigger hote hain.`,
        `Direct state variables ko modify mat karein balkay setter functions use karein taake infinite loop aur lag se bacha ja sake.`
      ]
    };
  }
  if (cleanTitle.includes('ai') || cleanTitle.includes('model') || cleanTitle.includes('gemini') || cleanTitle.includes('intelligence') || cleanTitle.includes('neural')) {
    return {
      en: [
        `Let us investigate the mechanics of neural intelligence. Large language models process natural language into numeric vectors.`,
        `These embedding vectors pass through layers of artificial neurons, applying multi-layered weights to calculate the output.`,
        `Watch the active neural node network map. Inputs trigger pathways across optimized connections to generate smart tokens.`,
        `By integrating cognitive endpoints, your software can interpret intent, categorize content, and assist users automatically.`
      ],
      roman: [
        `Chaliye ab neural network aur AI models ke kam karne ke tareeqe ko samajhte hain. AI text ko vectors me convert karta hai.`,
        `Yeh numbers neural layers me multiply aur check hote hain aur har node weights ke hisab se output calculate karti hai.`,
        `Simulation screen me nodes ko dekhein: live connections ke zariye accurate information analyze ho kar response ban rahi hai.`,
        `Gemini API aur dynamic prompts ke zariye aap aisi applications bana sakte hain jo user ke intentions ko automatic samajh sakein.`
      ]
    };
  }
  if (cleanTitle.includes('loop') || cleanTitle.includes('array') || cleanTitle.includes('code') || cleanTitle.includes('algorithm') || cleanTitle.includes('sort')) {
    return {
      en: [
        `Let us perform a detailed code-flow walkthrough of our core algorithm. Iterative structures scan indices sequentially.`,
        `We execute local comparisons, track current pointer coordinates, and mutate values under optimal time complexity.`,
        `In the visual chart below, watch the sorting pointers. Active comparison indices highlight in green during the pass.`,
        `Writing efficient loops avoids unnecessary CPU iterations, preserving battery power and server resources.`
      ],
      roman: [
        `Aayen hamare is algorithm ki complete dry-run dekhte hain. Iteration loops elements par ek ek kar ke move hote hain.`,
        `Hum temporary pointers aur conditions use karte hain taake minimum memory aur computational load par calculation mukammal ho.`,
        `Niche bane visual chart me active bars ko dekhein: pointers comparison values ko dynamic highlight kar rahe hain.`,
        `Behtareen loops aur nested limits se parhez aapke algorithm ko lightning-fast aur optimized banata hai.`
      ]
    };
  }
  
  return {
    en: [
      `We now proceed to the next comprehensive chapter of our course, focusing on: ${chapterTitle}.`,
      `Our focus shifts to production hardening, handling real-world latency spikes, and mitigating performance risks.`,
      `Study the active lesson workspace code on your panel. It illustrates robust modular functions customized for this task.`,
      `By mastering these edge cases, you ensure your production servers remain responsive under maximum stress.`
    ],
    roman: [
      `Ab hum hamare syllabus ke agle bohot hi ahem hissay par chalte hain jo hai: ${chapterTitle}.`,
      `Yahan hum real-world optimization seekhenge taake heavy client requests ke dauran bhi servers stable rahein.`,
      `Right panel me diya gaya code block study karein. Yeh in scenarios ke liye customized production boilerplate hai.`,
      `In ahem practices ko samajh kar aap kisi bhi high-load database ya network lag ko asani se debug aur fix kar sakenge.`
    ]
  };
}

export default function InteractiveVideoPlayer({
  moduleTitle,
  markdownContent,
  isPremium,
  onUpgradeClick,
}: InteractiveVideoPlayerProps) {
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [codeSnippets, setCodeSnippets] = useState<CodeSnippet[]>([]);
  const [activeChapterIndex, setActiveChapterIndex] = useState(0);

  // Player state
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0); // in seconds
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [volume, setVolume] = useState<number>(80);
  const [voiceEnabled, setVoiceEnabled] = useState(true);

  // New features
  const [subtitleLang, setSubtitleLang] = useState<'en' | 'roman'>('en');
  const [selectedPresenter, setSelectedPresenter] = useState<'sophia' | 'robo' | 'kabir'>('sophia');

  const activeChapter = chapters[activeChapterIndex] || chapters[0];
  const currentChapterStart = activeChapter?.seconds || 0;
  const nextChapterStart = chapters[activeChapterIndex + 1]?.seconds || 420;
  const chapterDuration = nextChapterStart - currentChapterStart;
  const timeInChapter = currentTime - currentChapterStart;

  const totalDuration = chapters.length > 0 ? chapters[chapters.length - 1].seconds + 120 : 420;

  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const lastSpokenRef = useRef<string>('');

  // Extract chapters and snippets
  useEffect(() => {
    const lines = markdownContent.split('\n');
    const parsedChapters: Chapter[] = [];
    const parsedSnippets: CodeSnippet[] = [];

    let currentChapterId = 'intro';
    
    parsedChapters.push({
      id: 'intro',
      title: 'Introduction & Core Architectural Blueprint',
      timestamp: '00:00',
      seconds: 0,
    });

    let currentSeconds = 60;
    let snippetCount = 0;

    let currentCodeBlock: string[] = [];
    let insideCodeBlock = false;
    let codeLanguage = '';

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();

      if (line.startsWith('## ') || line.startsWith('### ')) {
        const headerText = line.replace(/^#{2,3}\s+/, '');
        if (headerText.toLowerCase().includes('quiz') || headerText.toLowerCase().includes('project') || headerText.toLowerCase().includes('resource')) {
          continue;
        }

        const chapterId = `chapter_${parsedChapters.length}`;
        parsedChapters.push({
          id: chapterId,
          title: headerText,
          timestamp: formatTime(currentSeconds),
          seconds: currentSeconds,
        });

        currentChapterId = chapterId;
        currentSeconds += 110 + Math.floor(Math.random() * 40);
      }

      if (line.startsWith('```')) {
        if (!insideCodeBlock) {
          insideCodeBlock = true;
          codeLanguage = line.slice(3).trim() || 'javascript';
          currentCodeBlock = [];
        } else {
          insideCodeBlock = false;
          snippetCount++;
          const codeString = currentCodeBlock.join('\n');
          
          const previousLine = lines[i - currentCodeBlock.length - 2] || 'Key code block implementation.';
          
          parsedSnippets.push({
            id: `snippet_${snippetCount}`,
            chapterId: currentChapterId,
            title: `Interactive Lab Snippet #${snippetCount}`,
            code: codeString,
            explanation: previousLine.length > 15 ? previousLine : `An in-depth examination of standard design patterns and production implementation for ${moduleTitle}.`,
          });
        }
      } else if (insideCodeBlock) {
        currentCodeBlock.push(lines[i]);
      }
    }

    if (parsedChapters.length <= 1) {
      parsedChapters.push(
        { id: 'chap_1', title: 'Core Architectural Paradigms', timestamp: '01:30', seconds: 90 },
        { id: 'chap_2', title: 'Advanced Production Patterns', timestamp: '03:45', seconds: 225 },
        { id: 'chap_3', title: 'Troubleshooting & Edge Cases', timestamp: '06:00', seconds: 360 }
      );
    }

    if (parsedSnippets.length === 0) {
      parsedSnippets.push(
        {
          id: 'snip_1',
          chapterId: 'intro',
          title: 'Initial Module Concept Boilerplate',
          code: `// Initial boilerplate concepts\nexport function initializeModule(config) {\n  console.log("Setting up code context for:", config.name);\n  return {\n    active: true,\n    timestamp: Date.now()\n  };\n}`,
          explanation: 'Standard code declaration structure used for initializing complex runtime modules and tracking telemetry.'
        },
        {
          id: 'snip_2',
          chapterId: parsedChapters[1]?.id || 'chap_1',
          title: 'Advanced Handler & Callback Flow',
          code: `// Advanced controller logic\nasync function handleTransaction(userId, payload) {\n  const startTime = Date.now();\n  try {\n    const response = await dispatchPayload(payload);\n    return { success: true, elapsedMs: Date.now() - startTime };\n  } catch (err) {\n    return { success: false, error: err.message };\n  }\n}`,
          explanation: 'Resilient asynchronous event handlers equipped with robust diagnostics, timing parameters, and failover checks.'
        }
      );
    }

    setChapters(parsedChapters);
    setCodeSnippets(parsedSnippets);
  }, [markdownContent, moduleTitle]);

  // Video loop progress
  useEffect(() => {
    if (isPlaying) {
      intervalRef.current = setInterval(() => {
        setCurrentTime((prev) => {
          if (prev >= totalDuration) {
            setIsPlaying(false);
            return 0;
          }
          return prev + 1 * playbackRate;
        });
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isPlaying, playbackRate, totalDuration]);

  // Sync chapters
  useEffect(() => {
    let currentIdx = 0;
    for (let i = chapters.length - 1; i >= 0; i--) {
      if (currentTime >= chapters[i].seconds) {
        currentIdx = i;
        break;
      }
    }
    setActiveChapterIndex(currentIdx);
  }, [currentTime, chapters]);

  // Dynamic Narrative Generation
  const narrativeSet = getChapterNarrativeDetail(activeChapter?.title || '', moduleTitle);
  const currentLangSentences = subtitleLang === 'en' ? narrativeSet.en : narrativeSet.roman;
  const slideDuration = Math.max(1, chapterDuration / currentLangSentences.length);
  const activeSlideIndex = Math.min(
    Math.floor(timeInChapter / slideDuration),
    currentLangSentences.length - 1
  );
  const activeSubtitle = currentLangSentences[activeSlideIndex] || currentLangSentences[0];

  // Voice narration synchronization using Web Speech Synthesis
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    if (isPlaying && voiceEnabled && activeSubtitle && lastSpokenRef.current !== activeSubtitle) {
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(activeSubtitle);
        utterance.rate = playbackRate;
        utterance.volume = volume / 100;

        // Roman Urdu reads slightly better with Spanish/Italian/English phonetic parameters 
        // but English voices do exceptionally well if the user has good system engines.
        const voices = window.speechSynthesis.getVoices();
        const preferredVoice = voices.find(v => v.lang.startsWith('en') && v.name.toLowerCase().includes('google')) || 
                                voices.find(v => v.lang.startsWith('en'));
        if (preferredVoice) {
          utterance.voice = preferredVoice;
        }

        window.speechSynthesis.speak(utterance);
        lastSpokenRef.current = activeSubtitle;
      } catch (err) {
        console.warn('Speech synthesis error:', err);
      }
    }
  }, [isPlaying, voiceEnabled, activeSubtitle, volume, playbackRate]);

  // Mute voice synthesis when paused/reset
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    if (!isPlaying && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, [isPlaying]);

  function formatTime(secs: number) {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }

  const handleTimelineClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = x / rect.width;
    setCurrentTime(Math.floor(percentage * totalDuration));
  };

  const handleChapterClick = (chapter: Chapter) => {
    setCurrentTime(chapter.seconds);
    setIsPlaying(true);
  };

  const activeSnippets = codeSnippets.filter(snip => snip.chapterId === activeChapter?.id) || [];
  const displaySnippet = activeSnippets[0] || codeSnippets[0];

  // SVG character: Dr. Sophia (futuristic tech mentor)
  const renderDrSophia = () => {
    return (
      <svg viewBox="0 0 120 120" className="w-full h-full">
        {/* Ambient neck/collar light */}
        <defs>
          <radialGradient id="sophiaGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="60" cy="85" r="28" fill="url(#sophiaGlow)" className="animate-pulse" />

        {/* Torso & Shoulders with subtle sway */}
        <motion.g
          animate={isPlaying ? { y: [0, -1, 0], rotate: [0, 0.4, -0.4, 0] } : {}}
          transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
        >
          {/* Jacket */}
          <path d="M25,115 C25,95 40,80 60,80 C80,80 95,95 95,115 Z" fill="#1e1e24" stroke="#2e2e38" strokeWidth="1" />
          {/* Inner violet top */}
          <path d="M45,86 C45,86 60,105 60,105 C60,105 75,86 75,86 Z" fill="#7c3aed" />
          {/* Neck */}
          <rect x="54" y="65" width="12" height="18" rx="2" fill="#fbcfe8" />
          <path d="M54,78 C54,78 60,84 66,78" stroke="#f472b6" strokeWidth="1" fill="none" />
        </motion.g>

        {/* Head structure with bobbing */}
        <motion.g
          animate={isPlaying ? { y: [0, -1.5, 0], rotate: [0, 1, -1, 0] } : {}}
          transition={{ repeat: Infinity, duration: 3.2, ease: "easeInOut" }}
        >
          {/* Long flowing dark/violet hair back */}
          <path d="M34,45 C34,22 42,12 60,12 C78,12 86,22 86,45 C86,75 80,85 80,85 C80,85 70,82 60,82 C50,82 40,85 40,85 C40,85 34,75 34,45 Z" fill="#2d1e44" />
          <path d="M36,45 C36,25 44,15 60,15 C76,15 84,25 84,45 C84,65 74,74 74,74 C74,74 60,70 60,70 C60,70 46,74 46,74 C46,74 36,65 36,45 Z" fill="#4c1d95" />

          {/* Face */}
          <rect x="42" y="32" width="36" height="40" rx="16" fill="#fdf2f8" stroke="#fbcfe8" strokeWidth="0.5" />

          {/* Hair bangs */}
          <path d="M41,35 C45,25 54,22 60,28 C66,22 75,25 79,35 C80,38 78,40 76,38 C72,34 65,34 60,38 C55,34 48,34 44,38 C42,40 40,38 41,35 Z" fill="#2d1e44" />

          {/* Smart cyber glasses */}
          <rect x="43" y="44" width="15" height="9" rx="2" fill="#7c3aed" fillOpacity="0.15" stroke="#a78bfa" strokeWidth="1.5" />
          <rect x="62" y="44" width="15" height="9" rx="2" fill="#7c3aed" fillOpacity="0.15" stroke="#a78bfa" strokeWidth="1.5" />
          <line x1="58" y1="48" x2="62" y2="48" stroke="#a78bfa" strokeWidth="1.5" />
          {/* Cyber glowing lens points */}
          <circle cx="50" cy="48" r="1" fill="#10b981" />
          <circle cx="70" cy="48" r="1" fill="#10b981" />

          {/* Blinking eyes behind glasses */}
          <motion.g
            animate={{ scaleY: [1, 1, 0.1, 1, 1] }}
            transition={{ repeat: Infinity, duration: 4.2, times: [0, 0.94, 0.96, 0.98, 1] }}
            style={{ originX: '60px', originY: '45px' }}
          >
            <circle cx="50" cy="45" r="1.5" fill="#312e81" />
            <circle cx="70" cy="45" r="1.5" fill="#312e81" />
          </motion.g>

          {/* Mouth that speaks dynamically when playing */}
          <motion.ellipse
            cx="60"
            cy="61"
            rx="4"
            animate={isPlaying ? { ry: [1.5, 4.5, 1, 3.5, 1.5, 5, 1] } : { ry: 1 }}
            transition={{ repeat: Infinity, duration: 0.65, ease: "easeInOut" }}
            fill="#db2777"
          />

          {/* Ears with cyber earrings */}
          <circle cx="41" cy="52" r="2.5" fill="#fdf2f8" />
          <circle cx="79" cy="52" r="2.5" fill="#fdf2f8" />
          <circle cx="41" cy="55" r="1.5" fill="#10b981" className="animate-ping" />
          <circle cx="79" cy="55" r="1.5" fill="#10b981" />
        </motion.g>
      </svg>
    );
  };

  // SVG character: Robo-Tutor V2 (Sleek sci-fi robot)
  const renderRoboTutor = () => {
    return (
      <svg viewBox="0 0 120 120" className="w-full h-full">
        {/* Cyber base glow */}
        <circle cx="60" cy="85" r="30" fill="url(#sophiaGlow)" className="animate-pulse" />

        {/* Shoulders / Robot stand */}
        <motion.g
          animate={isPlaying ? { y: [0, -1.2, 0], rotate: [0, -0.5, 0.5, 0] } : {}}
          transition={{ repeat: Infinity, duration: 3.5, ease: "easeInOut" }}
        >
          {/* Mechanical neck connector */}
          <rect x="56" y="66" width="8" height="15" fill="#4b5563" stroke="#374151" strokeWidth="1" />
          <circle cx="60" cy="74" r="3" fill="#10b981" />

          {/* Torso plating */}
          <path d="M30,115 L40,82 L80,82 L90,115 Z" fill="#1f2937" stroke="#4b5563" strokeWidth="1.5" />
          <rect x="44" y="88" width="32" height="16" rx="3" fill="#111827" stroke="#374151" />
          {/* Energy gauge */}
          <motion.div>
            <rect x="48" y="93" width="24" height="4" rx="1" fill="#111827" />
            <rect x="48" y="93" width={isPlaying ? 20 : 12} height="4" rx="1" fill="#10b981" className="transition-all duration-1000" />
          </motion.div>
        </motion.g>

        {/* Floating Head unit */}
        <motion.g
          animate={isPlaying ? { y: [-2, 1, -2], rotate: [1, -1, 1] } : { y: [0, -1, 0] }}
          transition={{ repeat: Infinity, duration: 2.8, ease: "easeInOut" }}
        >
          {/* Robot Head structure */}
          <rect x="38" y="26" width="44" height="42" rx="12" fill="#374151" stroke="#4b5563" strokeWidth="2" />
          
          {/* Glowing Mechanical Ears/Antenna */}
          <rect x="33" y="38" width="5" height="14" rx="2" fill="#1f2937" />
          <rect x="82" y="38" width="5" height="14" rx="2" fill="#1f2937" />
          <circle cx="35" cy="35" r="2" fill="#10b981" className="animate-pulse" />
          <circle cx="85" cy="35" r="2" fill="#10b981" className="animate-pulse" />

          {/* Glossy Dark Glass Faceplate */}
          <rect x="43" y="31" width="34" height="28" rx="6" fill="#111827" stroke="#1f2937" strokeWidth="1" />

          {/* Matrix Eyes (glowing digital screens) */}
          <motion.g
            animate={{ scaleY: [1, 1, 0.1, 1, 1] }}
            transition={{ repeat: Infinity, duration: 5, times: [0, 0.95, 0.97, 0.99, 1] }}
            style={{ originX: '60px', originY: '40px' }}
          >
            {/* Left Eye screen matrix */}
            <rect x="48" y="36" width="8" height="8" rx="1.5" fill="#064e3b" />
            <circle cx="52" cy="40" r="2.5" fill="#34d399" />
            <circle cx="53" cy="39" r="1" fill="#fff" />

            {/* Right Eye screen matrix */}
            <rect x="64" y="36" width="8" height="8" rx="1.5" fill="#064e3b" />
            <circle cx="68" cy="40" r="2.5" fill="#34d399" />
            <circle cx="69" cy="39" r="1" fill="#fff" />
          </motion.g>

          {/* Mechanical Waveform Mouth (dancing bars) */}
          <g className="flex gap-0.5 justify-center">
            {/* We map five equalizer-like bars representing the electronic speaker */}
            <motion.rect
              x="52" y="52" width="2" rx="0.5"
              animate={isPlaying ? { height: [2, 7, 2, 8, 2], y: [52, 49, 52, 48, 52] } : { height: 2, y: 52 }}
              transition={{ repeat: Infinity, duration: 0.5 }}
              fill="#34d399"
            />
            <motion.rect
              x="55" y="52" width="2" rx="0.5"
              animate={isPlaying ? { height: [3, 10, 3, 6, 3], y: [51, 47, 51, 49, 51] } : { height: 3, y: 51 }}
              transition={{ repeat: Infinity, duration: 0.4 }}
              fill="#34d399"
            />
            <motion.rect
              x="58" y="52" width="4" rx="1"
              animate={isPlaying ? { height: [4, 12, 4, 14, 4], y: [50, 45, 50, 44, 50] } : { height: 4, y: 50 }}
              transition={{ repeat: Infinity, duration: 0.45 }}
              fill="#10b981"
            />
            <motion.rect
              x="63" y="52" width="2" rx="0.5"
              animate={isPlaying ? { height: [3, 10, 3, 6, 3], y: [51, 47, 51, 49, 51] } : { height: 3, y: 51 }}
              transition={{ repeat: Infinity, duration: 0.38 }}
              fill="#34d399"
            />
            <motion.rect
              x="66" y="52" width="2" rx="0.5"
              animate={isPlaying ? { height: [2, 7, 2, 8, 2], y: [52, 49, 52, 48, 52] } : { height: 2, y: 52 }}
              transition={{ repeat: Infinity, duration: 0.48 }}
              fill="#34d399"
            />
          </g>
        </motion.g>
      </svg>
    );
  };

  // SVG character: Professor Kabir (friendly academic master)
  const renderProfessorKabir = () => {
    return (
      <svg viewBox="0 0 120 120" className="w-full h-full">
        <circle cx="60" cy="85" r="28" fill="url(#sophiaGlow)" className="opacity-60" />

        {/* Shoulders and turtleneck */}
        <motion.g
          animate={isPlaying ? { y: [0, -0.8, 0], rotate: [0, 0.3, -0.3, 0] } : {}}
          transition={{ repeat: Infinity, duration: 4.5, ease: "easeInOut" }}
        >
          {/* Turtleneck shoulders */}
          <path d="M22,115 C22,93 38,78 60,78 C82,78 98,93 98,115 Z" fill="#1c1917" stroke="#292524" strokeWidth="1" />
          {/* Folded collar */}
          <rect x="48" y="70" width="24" height="12" rx="4" fill="#292524" stroke="#44403c" strokeWidth="1" />
          {/* Neck */}
          <rect x="52" y="60" width="16" height="15" fill="#fbcfe8" />
        </motion.g>

        {/* Head and features */}
        <motion.g
          animate={isPlaying ? { y: [0, -1.2, 0], rotate: [0, 0.5, -0.5, 0] } : {}}
          transition={{ repeat: Infinity, duration: 3.8, ease: "easeInOut" }}
        >
          {/* Soft academic hair */}
          <path d="M36,44 C36,25 44,14 60,14 C76,14 84,25 84,44 C84,55 81,60 81,60 C81,60 72,56 60,56 C48,56 39,60 39,60 C39,60 36,55 36,44 Z" fill="#78716c" />
          <circle cx="40" cy="40" r="10" fill="#78716c" />
          <circle cx="80" cy="40" r="10" fill="#78716c" />
          <circle cx="60" cy="20" r="15" fill="#78716c" />
          <path d="M38,40 C42,28 50,22 60,22 C70,22 78,28 82,40" fill="none" stroke="#a8a29e" strokeWidth="2.5" />

          {/* Wise Face */}
          <rect x="42" y="32" width="36" height="38" rx="14" fill="#ffedd5" stroke="#fed7aa" strokeWidth="0.5" />

          {/* Friendly Grey Eyebrows */}
          <path d="M46,38 C49,36 53,36 55,38" fill="none" stroke="#78716c" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M65,38 C67,36 71,36 74,38" fill="none" stroke="#78716c" strokeWidth="1.5" strokeLinecap="round" />

          {/* Friendly Eyes */}
          <motion.g
            animate={{ scaleY: [1, 1, 0.1, 1, 1] }}
            transition={{ repeat: Infinity, duration: 4.8, times: [0, 0.93, 0.95, 0.97, 1] }}
            style={{ originX: '60px', originY: '42px' }}
          >
            <circle cx="50" cy="42" r="1.5" fill="#292524" />
            <circle cx="70" cy="42" r="1.5" fill="#292524" />
          </motion.g>

          {/* Reading glasses */}
          <circle cx="50" cy="42" r="6" fill="none" stroke="#d97706" strokeWidth="1" />
          <circle cx="70" cy="42" r="6" fill="none" stroke="#d97706" strokeWidth="1" />
          <line x1="56" y1="42" x2="64" y2="42" stroke="#d97706" strokeWidth="1" />

          {/* Mustache / Beard top */}
          <path d="M48,58 C52,56 68,56 72,58 C72,58 68,62 60,62 C52,62 48,58 48,58 Z" fill="#d6d3d1" />

          {/* Mouth speaking animation */}
          <motion.ellipse
            cx="60"
            cy="54"
            rx="3"
            animate={isPlaying ? { ry: [1, 3, 0.8, 2.5, 1] } : { ry: 0.8 }}
            transition={{ repeat: Infinity, duration: 0.6 }}
            fill="#991b1b"
          />
        </motion.g>
      </svg>
    );
  };

  const renderActiveAnimation = () => {
    const title = activeChapter?.title?.toLowerCase() || '';

    if (title.includes('ai') || title.includes('model') || title.includes('gemini') || title.includes('intelligence') || title.includes('neural')) {
      return (
        <div className="absolute inset-0 flex items-center justify-center p-3 z-0 overflow-hidden bg-stone-950/40">
          <div className="relative w-full h-full flex items-center justify-between px-2">
            <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:10px_18px]" />
            
            <svg className="absolute inset-0 w-full h-full z-0 overflow-visible" style={{ pointerEvents: 'none' }}>
              {[0, 1, 2].map((i) =>
                [0, 1, 2, 3].map((j) => (
                  <line
                    key={`line-ih-${i}-${j}`}
                    x1="12%"
                    y1={`${22 + i * 28}%`}
                    x2="50%"
                    y2={`${12 + j * 25}%`}
                    stroke="rgba(139, 92, 246, 0.25)"
                    strokeWidth="1"
                  />
                ))
              )}
              {[0, 1, 2, 3].map((i) =>
                [0, 1].map((j) => (
                  <line
                    key={`line-ho-${i}-${j}`}
                    x1="50%"
                    y1={`${12 + i * 25}%`}
                    x2="88%"
                    y2={`${32 + j * 36}%`}
                    stroke="rgba(99, 102, 241, 0.25)"
                    strokeWidth="1"
                  />
                ))
              )}

              {isPlaying && [...Array(4)].map((_, idx) => (
                <motion.circle
                  key={`packet-${idx}`}
                  r="3"
                  fill={idx % 2 === 0 ? '#10b981' : '#a78bfa'}
                  initial={{ cx: "12%", cy: `${22 + (idx % 3) * 28}%` }}
                  animate={{
                    cx: ["12%", "50%", "88%"],
                    cy: [
                      `${22 + (idx % 3) * 28}%`, 
                      `${12 + ((idx + 1) % 4) * 25}%`, 
                      `${32 + (idx % 2) * 36}%`
                    ],
                    opacity: [0, 1, 1, 0]
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    delay: idx * 0.7,
                    ease: "linear"
                  }}
                />
              ))}
            </svg>

            <div className="flex flex-col justify-around h-full z-10 w-8">
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={`in-${i}`}
                  animate={isPlaying ? { scale: [1, 1.15, 1] } : {}}
                  transition={{ repeat: Infinity, duration: 1.5, delay: i * 0.2 }}
                  className="w-4 h-4 rounded-full bg-violet-950 border border-violet-500 shadow-[0_0_8px_rgba(139,92,246,0.25)] flex items-center justify-center text-[7px] text-violet-400 font-bold"
                >
                  X{i}
                </motion.div>
              ))}
            </div>

            <div className="flex flex-col justify-around h-full z-10 w-8">
              {[0, 1, 2, 3].map((i) => (
                <motion.div
                  key={`mid-${i}`}
                  animate={isPlaying ? { scale: [1, 1.1, 1], backgroundColor: ['#0f172a', '#312e81', '#0f172a'] } : {}}
                  transition={{ repeat: Infinity, duration: 1.8, delay: i * 0.15 }}
                  className="w-4 h-4 rounded-full bg-slate-900 border border-indigo-500 shadow-[0_0_6px_rgba(99,102,241,0.15)] flex items-center justify-center text-[6px] text-indigo-400 font-bold"
                >
                  W{i}
                </motion.div>
              ))}
            </div>

            <div className="flex flex-col justify-around h-full z-10 w-8">
              {[0, 1].map((i) => (
                <motion.div
                  key={`out-${i}`}
                  animate={isPlaying ? { scale: [1, 1.2, 1], borderColor: ['#10b981', '#8b5cf6', '#10b981'] } : {}}
                  transition={{ repeat: Infinity, duration: 2, delay: i * 0.3 }}
                  className="w-4 h-4 rounded-full bg-slate-950 border border-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.3)] flex items-center justify-center text-[7px] text-emerald-400 font-bold"
                >
                  Y{i}
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      );
    }

    if (title.includes('api') || title.includes('fetch') || title.includes('network') || title.includes('server') || title.includes('http')) {
      return (
        <div className="absolute inset-0 flex items-center justify-center p-3 z-0 bg-stone-950/40">
          <div className="relative w-full h-full flex items-center justify-between px-2">
            <div className="flex flex-col items-center gap-1 z-10">
              <motion.div 
                animate={isPlaying ? { y: [0, -2, 0] } : {}}
                transition={{ repeat: Infinity, duration: 2 }}
                className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-750 flex items-center justify-center text-slate-300 shadow-sm"
              >
                <Laptop className="w-4 h-4 text-violet-450" />
              </motion.div>
              <span className="text-[7px] font-mono font-bold text-slate-400">CLIENT</span>
            </div>

            <div className="flex-1 relative h-1 border-t border-dashed border-slate-800 flex items-center">
              {isPlaying && (
                <>
                  <motion.div
                    animate={{
                      left: ["0%", "100%"],
                      opacity: [0, 1, 1, 0]
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                    className="absolute w-2 h-2 rounded-full bg-violet-500 flex items-center justify-center shadow-[0_0_6px_#8b5cf6]"
                  >
                    <span className="w-0.5 h-0.5 bg-white rounded-full" />
                  </motion.div>
                  
                  <motion.div
                    animate={{
                      right: ["0%", "100%"],
                      opacity: [0, 1, 1, 0]
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      delay: 1,
                      ease: "easeInOut"
                    }}
                    className="absolute w-2 h-2 rounded-full bg-emerald-500 flex items-center justify-center shadow-[0_0_6px_#10b981]"
                  >
                    <span className="w-0.5 h-0.5 bg-white rounded-full" />
                  </motion.div>
                </>
              )}
            </div>

            <div className="flex flex-col items-center gap-1 z-10">
              <motion.div 
                animate={isPlaying ? { scale: [1, 1.05, 1] } : {}}
                transition={{ repeat: Infinity, duration: 1.5 }}
                className="w-8 h-8 rounded-lg bg-indigo-950/40 border border-indigo-800 flex flex-col items-center justify-center text-indigo-300 shadow-sm"
              >
                <Server className="w-4 h-4 text-indigo-450" />
              </motion.div>
              <span className="text-[7px] font-mono font-bold text-slate-400">SERVER</span>
            </div>
          </div>
        </div>
      );
    }

    if (title.includes('database') || title.includes('sql') || title.includes('data') || title.includes('storage')) {
      return (
        <div className="absolute inset-0 flex items-center justify-center p-2 z-0 bg-stone-950/40">
          <div className="relative w-full h-full flex items-center justify-between px-2 gap-2">
            <div className="border border-slate-800 bg-slate-900/80 rounded-lg p-1.5 font-mono text-[7px] text-slate-300 space-y-0.5 shadow flex-1 h-[72px] overflow-hidden">
              <div className="bg-indigo-900/40 text-[6px] text-indigo-300 font-bold px-1 py-0.5 rounded border border-indigo-800/60 flex justify-between">
                <span>SQL TAB</span>
                <span>SCHEMA</span>
              </div>
              <div className="space-y-0.5 text-[6px] scale-[0.95] origin-top-left">
                <div className="flex justify-between border-b border-slate-800/40 px-0.5 py-0.2 text-emerald-400 font-bold">
                  <span>id: SERIAL</span>
                  <span>PK</span>
                </div>
                <div className="flex justify-between border-b border-slate-800/40 px-0.5 py-0.2">
                  <span>email: TEXT</span>
                  <span>UNIQ</span>
                </div>
                <div className="flex justify-between border-b border-slate-800/40 px-0.5 py-0.2">
                  <span>subscription: TEXT</span>
                  <span>DFLT</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center gap-1">
              <div className="relative w-10 h-14 border border-violet-800 bg-violet-950/20 rounded-t-2xl rounded-b-2xl flex flex-col justify-around py-1 items-center shadow">
                <Database className="w-5 h-5 text-violet-400 z-10 animate-pulse" />
                <motion.circle
                  cx="5" cy="5" r="2"
                  animate={isPlaying ? { scale: [1, 1.2, 1], opacity: [0.3, 0.8, 0.3] } : { opacity: 0.3 }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                  className="fill-emerald-450"
                />
              </div>
              <span className="text-[6px] font-mono font-bold text-slate-400">STORAGE</span>
            </div>
          </div>
        </div>
      );
    }

    if (title.includes('react') || title.includes('component') || title.includes('state') || title.includes('hook') || title.includes('ui')) {
      return (
        <div className="absolute inset-0 flex items-center justify-center p-2 z-0 bg-stone-950/40">
          <div className="relative w-full h-full flex flex-col justify-between items-center py-1">
            <div className="border border-indigo-800 bg-indigo-950/25 rounded-lg px-2 py-1 font-mono text-[8px] text-indigo-300 w-32 flex justify-between items-center shadow-sm">
              <span className="font-bold">{'<Parent />'}</span>
              <motion.span 
                animate={isPlaying ? { scale: [1, 1.05, 1], backgroundColor: ['#1e1b4b', '#4338ca', '#1e1b4b'] } : {}}
                transition={{ repeat: Infinity, duration: 2 }}
                className="bg-indigo-900 border border-indigo-750 px-1 py-0.2 rounded text-[6px]"
              >
                state
              </motion.span>
            </div>

            <div className="flex-1 w-[1px] border-r border-dashed border-slate-800 relative flex items-center justify-center">
              {isPlaying && (
                <motion.div
                  animate={{ y: [-10, 10], opacity: [0, 1, 0] }}
                  transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                  className="absolute bg-emerald-500 text-white font-mono text-[5px] px-1 rounded uppercase shadow"
                >
                  props
                </motion.div>
              )}
            </div>

            <div className="border border-violet-800 bg-violet-950/25 rounded-lg px-2 py-1 font-mono text-[8px] text-violet-300 w-32 flex justify-between items-center shadow-sm">
              <span className="font-bold">{'<Child />'}</span>
              <span className="text-[6px] text-emerald-400 font-bold border border-emerald-850 px-1 py-0.2 rounded">
                render
              </span>
            </div>
          </div>
        </div>
      );
    }

    if (title.includes('loop') || title.includes('array') || title.includes('code') || title.includes('algorithm') || title.includes('sort')) {
      const bars = [35, 65, 45, 80, 50, 95, 60];
      return (
        <div className="absolute inset-0 flex items-center justify-center p-2 z-0 bg-stone-950/40">
          <div className="relative w-full h-full flex flex-col justify-end">
            <div className="flex items-end justify-around h-16 px-2 w-full relative">
              {bars.map((height, i) => (
                <motion.div
                  key={`bar-${i}`}
                  className="w-3 rounded-t bg-gradient-to-t from-violet-600 to-indigo-500 border border-indigo-450 relative"
                  animate={isPlaying ? {
                    height: [`${height}%`, `${Math.max(15, (height + 25) % 100)}%`, `${height}%`]
                  } : { height: `${height}%` }}
                  transition={{ repeat: Infinity, duration: 2.2, delay: i * 0.2 }}
                />
              ))}
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="absolute inset-0 bg-gradient-to-tr from-violet-950/15 via-stone-950 to-stone-950 z-0 flex items-center justify-center overflow-hidden">
        <div className="relative w-28 h-28 flex items-center justify-center">
          <motion.div
            animate={isPlaying ? { rotate: 360 } : {}}
            transition={{ repeat: Infinity, duration: 16, ease: "linear" }}
            className="absolute w-24 h-24 rounded-full border border-dashed border-violet-500/10"
          />
          <motion.div
            animate={isPlaying ? { rotate: -360 } : {}}
            transition={{ repeat: Infinity, duration: 24, ease: "linear" }}
            className="absolute w-18 h-18 rounded-full border border-dashed border-indigo-400/15"
          />
          <motion.div
            animate={isPlaying ? { scale: [1, 1.05, 0.95, 1.05, 1] } : {}}
            transition={{ repeat: Infinity, duration: 2.5 }}
            className="w-8 h-8 rounded-full bg-gradient-to-tr from-violet-600 to-indigo-600 border border-violet-400 flex items-center justify-center z-10 shadow"
          >
            <Cpu className="w-4 h-4 text-white animate-spin" style={{ animationDuration: '10s' }} />
          </motion.div>
        </div>
      </div>
    );
  };

  if (!isPremium) {
    return (
      <div className="bg-stone-50 border border-stone-200/80 rounded-2xl p-6 text-center max-w-xl mx-auto my-8">
        <div className="w-14 h-14 bg-violet-50 text-violet-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <ListVideo className="w-7 h-7" />
        </div>
        <div className="inline-flex items-center gap-1 bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase mb-2">
          <Sparkles className="w-3 h-3 fill-amber-800" /> Premium Pro Lecture
        </div>
        <h3 className="text-base font-bold text-stone-900 mb-2">Unlock Interactive Video Labs</h3>
        <p className="text-stone-500 text-xs mb-6 leading-relaxed">
          Upgrade to Premium to watch customized interactive video lectures synchronized with real code walkthroughs, chapter timelines, and direct playground challenges.
        </p>
        <button
          onClick={onUpgradeClick}
          className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white font-bold py-2.5 px-6 rounded-xl shadow-md shadow-violet-500/10 cursor-pointer text-xs uppercase tracking-wider"
        >
          Upgrade to Premium Pro
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Intro Header banner with options */}
      <div className="bg-gradient-to-r from-violet-950 to-indigo-950 text-white p-5 rounded-2xl border border-violet-900/80 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-violet-500/20 text-violet-300 rounded-xl border border-violet-850/60 shrink-0">
            <Sparkle className="w-5 h-5 animate-pulse text-yellow-300" />
          </div>
          <div>
            <span className="font-extrabold text-sm text-white flex items-center gap-1.5">
              Premium Animated Character Video Labs
              <span className="bg-emerald-500 text-white text-[8px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider animate-pulse">
                Active
              </span>
            </span>
            <p className="text-violet-200 text-xs mt-0.5 leading-relaxed max-w-xl">
              An interactive learning studio featuring vector-animated character instructors lecturing in absolute detail. Switch presenters, choose languages, or test code live!
            </p>
          </div>
        </div>

        {/* Presenter Selector Row */}
        <div className="flex flex-col gap-1.5 shrink-0 bg-stone-900/80 p-2.5 rounded-xl border border-stone-800/80">
          <span className="text-[8px] font-bold text-stone-400 uppercase tracking-widest block">
            SELECT INSTRUCTOR
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setSelectedPresenter('sophia')}
              className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-all cursor-pointer ${
                selectedPresenter === 'sophia'
                  ? 'bg-violet-600 text-white shadow'
                  : 'bg-stone-850 text-stone-400 hover:text-stone-200'
              }`}
            >
              <User className="w-3 h-3" />
              Dr. Sophia
            </button>
            <button
              onClick={() => setSelectedPresenter('robo')}
              className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-all cursor-pointer ${
                selectedPresenter === 'robo'
                  ? 'bg-violet-600 text-white shadow'
                  : 'bg-stone-850 text-stone-400 hover:text-stone-200'
              }`}
            >
              <Cpu className="w-3 h-3" />
              Robo V2
            </button>
            <button
              onClick={() => setSelectedPresenter('kabir')}
              className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-all cursor-pointer ${
                selectedPresenter === 'kabir'
                  ? 'bg-violet-600 text-white shadow'
                  : 'bg-stone-850 text-stone-400 hover:text-stone-200'
              }`}
            >
              <User className="w-3 h-3" />
              Prof. Kabir
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Premium Character Presentation Stage (7/12 cols) */}
        <div className="lg:col-span-7 space-y-4">
          {/* Main Video Viewport split layout */}
          <div className="aspect-video bg-stone-950 rounded-2xl overflow-hidden relative border border-stone-850 shadow-xl flex flex-col justify-between p-4 group">
            {/* Split Screen Master Layout */}
            <div className="absolute inset-0 grid grid-cols-12 h-full w-full z-0">
              
              {/* Split left: Instructor Presenter Stage (40% width) */}
              <div className="col-span-5 bg-gradient-to-b from-stone-900 via-stone-950 to-stone-900 border-r border-stone-850/60 relative flex flex-col justify-end items-center pb-2 pt-10">
                <div className="absolute top-2 left-2 flex items-center gap-1 text-[7px] text-stone-400 uppercase tracking-widest">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                  <span>Presenter view</span>
                </div>

                {/* Animated instructor head/body based on selection */}
                <div className="w-24 h-24 mb-1">
                  {selectedPresenter === 'sophia' && renderDrSophia()}
                  {selectedPresenter === 'robo' && renderRoboTutor()}
                  {selectedPresenter === 'kabir' && renderProfessorKabir()}
                </div>

                {/* Digital podium and live speech wave */}
                <div className="w-4/5 bg-stone-900 border border-stone-800 px-2 py-1 rounded-md text-center shadow-inner z-10">
                  <span className="text-[8px] font-extrabold uppercase tracking-widest text-violet-400 block">
                    {selectedPresenter === 'sophia' && 'Dr. Sophia'}
                    {selectedPresenter === 'robo' && 'Robo-Tutor V2'}
                    {selectedPresenter === 'kabir' && 'Prof. Kabir'}
                  </span>
                  <span className="text-[6px] font-mono text-stone-500 tracking-tight block uppercase mt-0.5">
                    {selectedPresenter === 'sophia' && 'AI Lead Architect'}
                    {selectedPresenter === 'robo' && 'Smart Logic Droid'}
                    {selectedPresenter === 'kabir' && 'Senior Academic Dean'}
                  </span>

                  {/* Dancing sound waveform indicator when speaking */}
                  <div className="flex gap-0.5 justify-center h-2.5 items-center mt-1">
                    {[...Array(6)].map((_, i) => (
                      <motion.div
                        key={`pod-wave-${i}`}
                        animate={isPlaying ? { height: [2, 10, 2] } : { height: 2 }}
                        transition={{ repeat: Infinity, duration: 0.35 + i * 0.05 }}
                        className="w-[1.5px] bg-emerald-400 rounded-full"
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Split right: Presentation board/Visualizer (60% width) */}
              <div className="col-span-7 bg-stone-950 relative flex flex-col justify-center">
                <div className="absolute top-2 right-2 flex items-center gap-1 text-[7px] text-stone-400 uppercase tracking-widest">
                  <Sparkles className="w-2.5 h-2.5 text-violet-400 animate-spin" style={{ animationDuration: '12s' }} />
                  <span>Dynamic blackboard</span>
                </div>

                {renderActiveAnimation()}
              </div>

            </div>

            {/* Video overlay headers */}
            <div className="z-10 flex justify-between items-start">
              <span className="bg-stone-900/95 text-[9px] font-extrabold uppercase text-amber-400 border border-stone-800 px-2 py-0.5 rounded tracking-wider shadow-sm">
                Topic: {moduleTitle.slice(0, 24)}...
              </span>
              
              {/* Language subtitle selector */}
              <div className="flex items-center gap-1 bg-stone-900/95 border border-stone-800 p-0.5 rounded-lg shadow-sm">
                <button
                  onClick={() => setSubtitleLang('en')}
                  className={`px-1.5 py-0.5 rounded text-[8px] font-extrabold tracking-wider transition-all uppercase ${
                    subtitleLang === 'en' ? 'bg-violet-600 text-white' : 'text-stone-400 hover:text-white'
                  }`}
                >
                  EN
                </button>
                <button
                  onClick={() => setSubtitleLang('roman')}
                  className={`px-1.5 py-0.5 rounded text-[8px] font-extrabold tracking-wider transition-all uppercase ${
                    subtitleLang === 'roman' ? 'bg-violet-600 text-white' : 'text-stone-400 hover:text-white'
                  }`}
                  title="Roman Urdu/Hindi friendly explanation subtitle"
                >
                  Urdu/Hindi
                </button>
              </div>
            </div>

            {/* Center play state overlay */}
            <div className="z-10 self-center flex flex-col items-center mt-8">
              <AnimatePresence mode="wait">
                {!isPlaying ? (
                  <motion.button
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.8, opacity: 0 }}
                    onClick={() => setIsPlaying(true)}
                    className="w-14 h-14 bg-violet-600 hover:bg-violet-700 text-white rounded-full flex items-center justify-center shadow-lg cursor-pointer transform hover:scale-105 transition-all"
                  >
                    <Play className="w-7 h-7 fill-white ml-1" />
                  </motion.button>
                ) : (
                  <motion.button
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.8, opacity: 0 }}
                    onClick={() => setIsPlaying(false)}
                    className="w-14 h-14 bg-stone-900/90 text-white rounded-full flex items-center justify-center shadow-lg cursor-pointer opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <Pause className="w-7 h-7 fill-white" />
                  </motion.button>
                )}
              </AnimatePresence>
            </div>

            {/* Subtitle Caption Track */}
            <div className="z-10 bg-black/90 backdrop-blur-sm border border-stone-800 px-4 py-2 rounded-xl text-center max-w-[94%] mx-auto mb-1 relative shadow-lg">
              <span className="absolute -top-2 left-4 bg-violet-600 text-white text-[7px] font-extrabold px-1.5 py-0.5 rounded tracking-widest flex items-center gap-0.5 uppercase">
                <Radio className="w-2 h-2 animate-pulse text-emerald-400" />
                LECTURE CAPTIONS ({subtitleLang === 'en' ? 'ENGLISH' : 'ROMAN URDU/HINDI'})
              </span>
              <p className="text-stone-100 font-semibold text-xs leading-relaxed font-sans min-h-[36px] flex items-center justify-center">
                {activeSubtitle}
              </p>
            </div>

            {/* Video Footer Controls & Timelines */}
            <div className="z-10 bg-stone-900/95 border border-stone-800/80 p-3 rounded-xl space-y-2 shadow-lg">
              {/* Timeline seekbar */}
              <div className="relative">
                <div
                  onClick={handleTimelineClick}
                  className="w-full h-1.5 bg-stone-800 rounded-full cursor-pointer relative"
                >
                  <div className="absolute top-0 left-0 h-full bg-stone-700 rounded-full w-4/5" />
                  <div
                    className="absolute top-0 left-0 h-full bg-gradient-to-r from-violet-500 to-indigo-500 rounded-full"
                    style={{ width: `${(currentTime / totalDuration) * 100}%` }}
                  />

                  {/* Chapter ticks on seeker */}
                  {chapters.map((ch, i) => {
                    const pct = (ch.seconds / totalDuration) * 100;
                    return (
                      <div
                        key={ch.id}
                        className="absolute top-1/2 transform -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-white border border-stone-800"
                        style={{ left: `${pct}%` }}
                        title={ch.title}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Functional actions */}
              <div className="flex justify-between items-center text-stone-300 text-xs">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="hover:text-white cursor-pointer"
                  >
                    {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => setCurrentTime(0)}
                    className="hover:text-white cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>

                  <div className="flex items-center gap-1.5 bg-stone-850 px-2 py-0.5 rounded border border-stone-800">
                    <Volume2 className="w-3.5 h-3.5 text-stone-400" />
                    <span className="text-[10px] font-mono">{volume}%</span>
                  </div>

                  <span className="text-[10px] font-mono text-stone-400">
                    {formatTime(currentTime)} / {formatTime(totalDuration)}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {/* Voice Synthesis toggle */}
                  <button
                    onClick={() => setVoiceEnabled(!voiceEnabled)}
                    className={`flex items-center gap-1 px-2 py-1 rounded-lg border transition-all cursor-pointer ${
                      voiceEnabled 
                        ? 'bg-violet-950/40 border-violet-800 text-violet-300 shadow-sm' 
                        : 'bg-stone-850 border-stone-800 text-stone-500 hover:text-stone-300'
                    }`}
                    title={voiceEnabled ? "Mute lecture voice-over" : "Unmute lecture voice-over"}
                  >
                    {voiceEnabled ? <Mic className="w-3.5 h-3.5 text-emerald-400" /> : <MicOff className="w-3.5 h-3.5" />}
                    <span className="text-[9px] font-bold tracking-wider uppercase">Voice</span>
                  </button>

                  <div className="flex items-center gap-1 bg-stone-800 rounded-lg p-0.5 border border-stone-700">
                    {[1, 1.5, 2].map((rate) => (
                      <button
                        key={rate}
                        onClick={() => setPlaybackRate(rate)}
                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                          playbackRate === rate
                            ? 'bg-violet-600 text-white'
                            : 'text-stone-400 hover:text-white'
                        }`}
                      >
                        {rate}x
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Chapters Checklist */}
          <div className="bg-white rounded-2xl border border-stone-150 p-4 shadow-sm">
            <h4 className="text-xs font-extrabold text-stone-400 tracking-wider uppercase mb-3 flex items-center gap-1.5">
              <ListVideo className="w-4 h-4 text-violet-500" />
              Syllabus Chapters ({chapters.length})
            </h4>
            <div className="space-y-1">
              {chapters.map((ch, idx) => {
                const isActive = activeChapterIndex === idx;
                const isCompleted = currentTime > ch.seconds;
                return (
                  <button
                    key={ch.id}
                    onClick={() => handleChapterClick(ch)}
                    className={`w-full text-left p-2.5 rounded-xl flex items-center justify-between transition-all cursor-pointer ${
                      isActive
                        ? 'bg-violet-50/75 text-violet-950 border border-violet-100'
                        : 'hover:bg-stone-50 text-stone-600'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="shrink-0">
                        {isCompleted && !isActive ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 fill-emerald-50" />
                        ) : (
                          <span className={`w-4 h-4 rounded-full border text-[9px] font-bold flex items-center justify-center ${
                            isActive ? 'border-violet-500 text-violet-600 bg-white' : 'border-stone-300'
                          }`}>
                            {idx + 1}
                          </span>
                        )}
                      </div>
                      <span className={`text-xs ${isActive ? 'font-bold text-violet-950' : 'font-medium text-stone-800'}`}>
                        {ch.title}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-stone-400 bg-stone-100 px-1.5 py-0.5 rounded">
                      {ch.timestamp}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Code Synchronized Panel (5/12 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-stone-900 text-stone-100 rounded-2xl overflow-hidden border border-stone-800 shadow-md flex flex-col h-full self-stretch min-h-[460px]">
            {/* Terminal Header */}
            <div className="bg-stone-950 px-4 py-3 border-b border-stone-850 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Terminal className="w-4 h-4 text-violet-400" />
                <span className="text-[11px] font-mono font-bold tracking-tight text-stone-300">
                  Synchronized Lesson Workspace
                </span>
              </div>
              <span className="text-[10px] font-mono bg-stone-850 px-2 py-0.5 rounded text-violet-300">
                Live updates with timeline
              </span>
            </div>

            {/* active text details */}
            <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="bg-stone-850 p-3 rounded-xl border border-stone-800">
                  <span className="text-[9px] font-extrabold uppercase text-violet-400 tracking-wider">
                    LECTURER INSIGHTS
                  </span>
                  <h5 className="text-xs font-bold text-white mt-0.5">
                    {activeChapter?.title}
                  </h5>
                  <p className="text-stone-300 text-[11px] mt-1.5 leading-relaxed">
                    {displaySnippet?.explanation}
                  </p>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between items-center px-1">
                    <span className="text-[9px] font-mono text-stone-400 uppercase">
                      Code Workspace
                    </span>
                    <span className="text-[9px] font-mono text-stone-400">
                      read-only
                    </span>
                  </div>
                  <pre className="p-4 bg-stone-950 rounded-xl overflow-x-auto border border-stone-850 font-mono text-xs text-stone-200 leading-normal whitespace-pre-wrap max-h-[220px]">
                    <code>{displaySnippet?.code}</code>
                  </pre>
                </div>
              </div>

              {/* Mini feedback checklist */}
              <div className="pt-2 border-t border-stone-800/80 flex items-center justify-between text-[11px] text-stone-400">
                <div className="flex items-center gap-1 text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5 fill-emerald-950" />
                  <span>Sync logic online</span>
                </div>
                <span className="italic font-mono text-[9px]">
                  Bespoke code learning active
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
