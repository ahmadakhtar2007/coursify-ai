import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, GraduationCap, Library, PlusCircle, Trophy, BookOpen, Star, Flame, Crown, Sun, Moon, LogIn, LogOut, Coins } from 'lucide-react';
import CourseCreator from './components/CourseCreator';
import CourseLibrary from './components/CourseLibrary';
import CourseViewer from './components/CourseViewer';
import Subscription from './components/Subscription';
import AuthPortal from './components/AuthPortal';
import { Course } from './types';
import { auth, db, onAuthStateChanged, collection, query, where, getDocs, setDoc, doc, deleteDoc, getDoc } from './lib/firebase';
import { sendEmailVerification } from 'firebase/auth';

const LOCAL_STORAGE_KEY = 'coursify_ai_courses';
const STUDENT_NAME_KEY = 'coursify_ai_student_name';
const SUBSCRIPTION_KEY = 'coursify_ai_subscription';

export default function App() {
  const [activeTab, setActiveTab] = useState<'create' | 'library' | 'viewer' | 'subscription'>('create');
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [studentName, setStudentName] = useState('Ahmad Akhtar');
  const [subscription, setSubscription] = useState<'free' | 'pro'>('free');
  const [viewerInitialTab, setViewerInitialTab] = useState<'lesson' | 'certificate'>('lesson');

  // Firebase Auth states
  const [currentUser, setCurrentUser] = useState<any | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isAuthPortalOpen, setIsAuthPortalOpen] = useState(false);

  // Email verification states
  const [verificationEmailSent, setVerificationEmailSent] = useState(false);
  const [verificationLoading, setVerificationLoading] = useState(false);
  const [verificationMessage, setVerificationMessage] = useState<string | null>(null);
  const [verificationError, setVerificationError] = useState<string | null>(null);

  const handleResendVerification = async () => {
    if (!auth.currentUser) return;
    setVerificationLoading(true);
    setVerificationMessage(null);
    setVerificationError(null);
    try {
      await sendEmailVerification(auth.currentUser);
      setVerificationEmailSent(true);
      setVerificationMessage('Verification email has been sent successfully! Please check your inbox (and spam folder).');
    } catch (err: any) {
      console.error('Error sending verification email:', err);
      setVerificationError('Failed to send verification email: ' + (err.message || err));
    } finally {
      setVerificationLoading(false);
    }
  };

  const handleCheckVerificationStatus = async () => {
    if (!auth.currentUser) return;
    setVerificationLoading(true);
    setVerificationMessage(null);
    setVerificationError(null);
    try {
      await auth.currentUser.reload();
      const updatedUser = auth.currentUser;
      if (updatedUser?.emailVerified) {
        setVerificationMessage('Success! Your email is verified.');
        setTimeout(() => {
          setCurrentUser({ ...updatedUser });
          // Reset states
          setVerificationMessage(null);
          setVerificationEmailSent(false);
        }, 1500);
      } else {
        setVerificationError('Your email is not verified yet. Please click the link inside the verification email we sent to ' + updatedUser?.email);
      }
    } catch (err: any) {
      console.error('Error checking verification status:', err);
      setVerificationError('Failed to check verification status: ' + (err.message || err));
    } finally {
      setVerificationLoading(false);
    }
  };

  // Streak State Management
  const [streakCount, setStreakCount] = useState<number>(0);
  const [lastCheckIn, setLastCheckIn] = useState<string | null>(null);
  const [hasCheckedInToday, setHasCheckedInToday] = useState<boolean>(false);
  const [streakHistory, setStreakHistory] = useState<string[]>([]);

  // Coins State Management (Welcome gift: 50 coins, daily: 5, week: 20, per course: 20)
  const [coins, setCoins] = useState<number>(() => {
    try {
      const stored = localStorage.getItem('coursify_ai_coins');
      return stored ? parseInt(stored, 10) : 50;
    } catch (e) {
      return 50;
    }
  });

  const updateCoins = async (newCoins: number) => {
    setCoins(newCoins);
    try {
      localStorage.setItem('coursify_ai_coins', newCoins.toString());
      if (currentUser) {
        const userDocRef = doc(db, 'users', currentUser.uid);
        await setDoc(userDocRef, { coins: newCoins }, { merge: true });
      }
    } catch (e: any) {
      if (e?.message?.includes('offline') || e?.code === 'unavailable') {
        console.warn('Firestore is offline, saved coins locally only:', newCoins);
      } else {
        console.error('Error saving coins:', e);
      }
    }
  };

  const getTodayString = () => {
    const d = new Date();
    const offset = d.getTimezoneOffset();
    const localDate = new Date(d.getTime() - (offset * 60 * 1000));
    return localDate.toISOString().split('T')[0];
  };

  const getYesterdayString = () => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    const offset = d.getTimezoneOffset();
    const localDate = new Date(d.getTime() - (offset * 60 * 1000));
    return localDate.toISOString().split('T')[0];
  };
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const stored = localStorage.getItem('coursify_ai_theme');
      if (stored === 'dark' || stored === 'light') {
        return stored as 'dark' | 'light';
      }
    } catch (e) {
      console.error(e);
    }
    return 'light';
  });

  // Sync theme
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('coursify_ai_theme', theme);
    } catch (e) {
      console.error(e);
    }
  }, [theme]);

  // Load courses, subscription, and custom profile on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (stored) {
        setCourses(JSON.parse(stored));
        // If there are courses already, land on the Library/Dashboard instead
        setActiveTab('library');
      }
    } catch (e) {
      console.error('Error loading local storage data:', e);
    }

    const storedName = localStorage.getItem(STUDENT_NAME_KEY);
    if (storedName) {
      setStudentName(storedName);
    }

    const storedSub = localStorage.getItem(SUBSCRIPTION_KEY);
    if (storedSub === 'pro' || storedSub === 'free') {
      setSubscription(storedSub as 'free' | 'pro');
    }
  }, []);

  // Check URL params for successful payment status redirects
  useEffect(() => {
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const paymentStatus = urlParams.get('payment_status');
      if (paymentStatus === 'success') {
        // Upgrade user to pro
        setSubscription('pro');
        localStorage.setItem(SUBSCRIPTION_KEY, 'pro');

        // Clean up URL query parameters so page refreshes/reloads remain clean
        const cleanUrl = window.location.protocol + "//" + window.location.host + window.location.pathname;
        window.history.replaceState({ path: cleanUrl }, '', cleanUrl);

        // Notify user or land on subscription tab to celebrate
        setActiveTab('subscription');

        setTimeout(() => {
          import('canvas-confetti').then((module) => {
            const confettiFn = module.default || module;
            confettiFn({
              particleCount: 150,
              spread: 80,
              origin: { y: 0.6 }
            });
          });
        }, 500);
      }
    } catch (error) {
      console.error('Error parsing payment status from URL:', error);
    }
  }, []);

  // Firestore Synchronization Helpers
  const syncCourseToFirestore = async (course: Course, uid: string) => {
    try {
      const courseRef = doc(db, 'courses', course.id);
      await setDoc(courseRef, {
        ...course,
        userId: uid,
        syncedAt: new Date().toISOString()
      }, { merge: true });
    } catch (err: any) {
      if (err?.message?.includes('offline') || err?.code === 'unavailable') {
        console.warn('Firestore is offline, saving course locally only.');
      } else {
        console.error('Error syncing course to Firestore:', err);
      }
    }
  };

  const deleteCourseFromFirestore = async (courseId: string) => {
    try {
      const courseRef = doc(db, 'courses', courseId);
      await deleteDoc(courseRef);
    } catch (err: any) {
      if (err?.message?.includes('offline') || err?.code === 'unavailable') {
        console.warn('Firestore is offline, unable to delete from cloud.');
      } else {
        console.error('Error deleting course from Firestore:', err);
      }
    }
  };

  const loadAndSyncUserCourses = async (uid: string, currentLocalCourses: Course[]) => {
    try {
      const q = query(collection(db, 'courses'), where('userId', '==', uid));
      const querySnapshot = await getDocs(q);
      const firestoreCourses: Course[] = [];
      querySnapshot.forEach((docSnap) => {
        firestoreCourses.push(docSnap.data() as Course);
      });

      if (firestoreCourses.length > 0) {
        setCourses(firestoreCourses);
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(firestoreCourses));
      } else if (currentLocalCourses.length > 0) {
        for (const course of currentLocalCourses) {
          await syncCourseToFirestore(course, uid);
        }
      }
    } catch (err: any) {
      if (err?.message?.includes('offline') || err?.code === 'unavailable') {
        console.warn('Firestore is offline, loaded local courses only.');
      } else {
        console.error('Error loading user courses from Firestore:', err);
      }
    }
  };

  // Listen to Firebase Auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setCurrentUser(user);
        setStudentName(user.displayName || 'Google Student');
        
        try {
          const userDocRef = doc(db, 'users', user.uid);
          const userDocSnap = await getDoc(userDocRef);
          if (userDocSnap.exists()) {
            const userData = userDocSnap.data();
            if (userData.subscription === 'pro') {
              setSubscription('pro');
            }
            if (!userData.name) {
              await setDoc(userDocRef, { name: user.displayName || studentName }, { merge: true });
            }
            if (typeof userData.coins === 'number') {
              setCoins(userData.coins);
              localStorage.setItem('coursify_ai_coins', userData.coins.toString());
            } else {
              setCoins(50);
              localStorage.setItem('coursify_ai_coins', '50');
              await setDoc(userDocRef, { coins: 50 }, { merge: true });
            }
          } else {
            await setDoc(userDocRef, {
              uid: user.uid,
              name: user.displayName || 'Google Student',
              email: user.email,
              createdAt: new Date().toISOString(),
              subscription: 'free',
              coins: 50
            });
            setCoins(50);
            localStorage.setItem('coursify_ai_coins', '50');
          }
        } catch (e: any) {
          if (e?.message?.includes('offline') || e?.code === 'unavailable') {
            console.warn('Firestore is offline. Syncing user profile from cache/localStorage.');
            // Offline fallback: load coins and subscription from localStorage if available
            const storedCoins = localStorage.getItem('coursify_ai_coins');
            if (storedCoins) setCoins(parseInt(storedCoins, 10));
            const storedSub = localStorage.getItem(SUBSCRIPTION_KEY);
            if (storedSub === 'pro' || storedSub === 'free') {
              setSubscription(storedSub as 'free' | 'pro');
            }
          } else {
            console.error('Error syncing user profile:', e);
          }
        }

        let currentLocalCourses: Course[] = [];
        try {
          const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
          if (stored) {
            currentLocalCourses = JSON.parse(stored);
          }
        } catch (e) {
          console.error(e);
        }

        await loadAndSyncUserCourses(user.uid, currentLocalCourses);
        setAuthLoading(false);
      } else {
        setCurrentUser(null);
        try {
          const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
          if (stored) {
            setCourses(JSON.parse(stored));
          } else {
            setCourses([]);
          }
        } catch (e) {
          console.error(e);
        }
        // Load guest coins
        try {
          const storedCoins = localStorage.getItem('coursify_ai_coins');
          setCoins(storedCoins ? parseInt(storedCoins, 10) : 50);
        } catch (e) {
          setCoins(50);
        }
        setAuthLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  // Initialize and check streaks on load
  useEffect(() => {
    try {
      const todayStr = getTodayString();
      const yesterdayStr = getYesterdayString();
      
      const storedStreak = localStorage.getItem('coursify_ai_streak_count');
      const storedLastCheckIn = localStorage.getItem('coursify_ai_last_checkin_date');
      const storedHistory = localStorage.getItem('coursify_ai_streak_history');
      
      let currentStreak = storedStreak ? parseInt(storedStreak, 10) : 0;
      let lastCheckInDateVal = storedLastCheckIn || null;
      let history: string[] = storedHistory ? JSON.parse(storedHistory) : [];
      
      if (lastCheckInDateVal === todayStr) {
        setHasCheckedInToday(true);
      } else if (lastCheckInDateVal === yesterdayStr) {
        setHasCheckedInToday(false);
      } else {
        // Last check-in was before yesterday (streak broken)
        if (lastCheckInDateVal !== null) {
          currentStreak = 0;
          localStorage.setItem('coursify_ai_streak_count', '0');
        }
        setHasCheckedInToday(false);
      }
      
      setStreakCount(currentStreak);
      setLastCheckIn(lastCheckInDateVal);
      setStreakHistory(history);
    } catch (e) {
      console.error('Error loading streak data:', e);
    }
  }, []);

  const handleCheckIn = () => {
    try {
      const todayStr = getTodayString();
      const yesterdayStr = getYesterdayString();
      
      let newStreak = streakCount;
      if (lastCheckIn === yesterdayStr) {
        newStreak += 1;
      } else if (lastCheckIn === todayStr) {
        return; // Already checked in
      } else {
        newStreak = 1; // Streak started/restarted
      }
      
      setStreakCount(newStreak);
      setLastCheckIn(todayStr);
      setHasCheckedInToday(true);
      
      localStorage.setItem('coursify_ai_streak_count', newStreak.toString());
      localStorage.setItem('coursify_ai_last_checkin_date', todayStr);
      
      const storedHistory = localStorage.getItem('coursify_ai_streak_history');
      let history: string[] = storedHistory ? JSON.parse(storedHistory) : [];
      if (!history.includes(todayStr)) {
        history.push(todayStr);
        setStreakHistory(history);
        localStorage.setItem('coursify_ai_streak_history', JSON.stringify(history));
      }

      // Coins reward logic: +5 daily check-in, +20 bonus for completing a week (multiple of 7 streak)
      let coinReward = 5;
      if (newStreak > 0 && newStreak % 7 === 0) {
        coinReward += 20;
      }
      updateCoins(coins + coinReward);
    } catch (e) {
      console.error('Error checking in:', e);
    }
  };

  const handleSimulateYesterday = () => {
    try {
      const yesterdayStr = getYesterdayString();
      setLastCheckIn(yesterdayStr);
      setHasCheckedInToday(false);
      localStorage.setItem('coursify_ai_last_checkin_date', yesterdayStr);
      
      // Also ensure that yesterday is added to history
      const storedHistory = localStorage.getItem('coursify_ai_streak_history');
      let history: string[] = storedHistory ? JSON.parse(storedHistory) : [];
      if (!history.includes(yesterdayStr)) {
        history.push(yesterdayStr);
        setStreakHistory(history);
        localStorage.setItem('coursify_ai_streak_history', JSON.stringify(history));
      }
    } catch (e) {
      console.error('Error simulating yesterday checkin:', e);
    }
  };

  const onDeductCoins = (amount: number): boolean => {
    if (coins < amount) {
      return false;
    }
    updateCoins(coins - amount);
    return true;
  };

  // Sync courses to localStorage whenever state updates
  const saveCourses = (updatedCourses: Course[]) => {
    setCourses(updatedCourses);
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updatedCourses));
    } catch (e) {
      console.error('Error saving local storage data:', e);
    }
  };

  const handleUpgrade = async (plan: 'pro') => {
    setSubscription(plan);
    try {
      localStorage.setItem(SUBSCRIPTION_KEY, plan);
      if (currentUser) {
        const userDocRef = doc(db, 'users', currentUser.uid);
        await setDoc(userDocRef, { subscription: plan }, { merge: true });
      }
    } catch (e) {
      console.error('Error saving subscription:', e);
    }
    setActiveTab('library');
  };

  const handleCourseGenerated = (newCourse: Course) => {
    const updated = [newCourse, ...courses];
    saveCourses(updated);
    if (currentUser) {
      syncCourseToFirestore(newCourse, currentUser.uid);
    }
    setSelectedCourseId(newCourse.id);
    setActiveTab('viewer');
  };

  const handleUpdateCourse = (updatedCourse: Course) => {
    const updated = courses.map((c) => (c.id === updatedCourse.id ? updatedCourse : c));
    saveCourses(updated);
    if (currentUser) {
      syncCourseToFirestore(updatedCourse, currentUser.uid);
    }
  };

  const handleDeleteCourse = (courseId: string) => {
    const updated = courses.filter((c) => c.id !== courseId);
    saveCourses(updated);
    if (currentUser) {
      deleteCourseFromFirestore(courseId);
    }
    if (selectedCourseId === courseId) {
      setSelectedCourseId(null);
      setActiveTab('library');
    }
  };

  const handleSelectCourse = (courseId: string, initialTab: 'lesson' | 'certificate' = 'lesson') => {
    setSelectedCourseId(courseId);
    setViewerInitialTab(initialTab);
    setActiveTab('viewer');
  };

  // Compute overall learning metrics
  const totalCompletedHours = courses
    .filter(c => c.metadata.completed)
    .reduce((sum, c) => sum + c.metadata.estimatedHours, 0);

  const completedModulesCount = courses.reduce(
    (sum, c) => sum + c.modules.filter(m => m.completed).length,
    0
  );

  const activeCourse = courses.find((c) => c.id === selectedCourseId) || null;

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-stone-950 flex flex-col items-center justify-center relative overflow-hidden select-none">
        {/* Decorative Glow Blobs */}
        <div className="absolute top-[-10%] left-[-10%] w-[400px] h-[400px] rounded-full bg-violet-500/10 blur-[100px] pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[400px] h-[400px] rounded-full bg-pink-500/10 blur-[100px] pointer-events-none" />
        
        <div className="flex flex-col items-center gap-4 text-center z-10">
          <div className="w-16 h-16 bg-cosmic-gradient rounded-2xl flex items-center justify-center text-white shadow-xl shadow-violet-500/25 animate-pulse">
            <GraduationCap className="w-8 h-8 animate-bounce" />
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-900 dark:text-stone-50 tracking-tight">Coursify AI</h1>
            <p className="text-xs text-slate-400 dark:text-stone-500 font-bold uppercase tracking-wider mt-1">Initializing Learning Portal...</p>
          </div>
          <div className="w-24 bg-slate-200 dark:bg-stone-800 h-1.5 rounded-full overflow-hidden mt-2 relative">
            <div className="bg-cosmic-gradient h-full rounded-full animate-pulse" style={{ width: '100%' }} />
          </div>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-stone-950 flex flex-col justify-center items-center p-4 relative overflow-hidden select-text">
        {/* Decorative Glow Blobs */}
        <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-violet-500/10 dark:bg-violet-600/12 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-pink-500/10 dark:bg-pink-600/12 blur-[120px] pointer-events-none" />

        <div className="z-10 flex flex-col items-center mb-4">
          <div className="w-14 h-14 bg-cosmic-gradient rounded-2xl flex items-center justify-center text-white shadow-xl shadow-violet-500/25 mb-4">
            <GraduationCap className="w-7 h-7" />
          </div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-stone-50 tracking-tight bg-gradient-to-r from-violet-600 via-indigo-600 to-fuchsia-500 dark:from-violet-400 dark:via-indigo-300 dark:to-pink-400 text-transparent bg-clip-text">Coursify AI</h1>
          <p className="text-xs text-slate-400 dark:text-stone-500 font-extrabold uppercase tracking-widest mt-1.5">Bespoke AI-Generated Curriculums</p>
        </div>

        <AuthPortal 
          isOpen={true} 
          onClose={() => {}} 
          showCloseButton={false}
          onAuthSuccess={(user) => {
            setCurrentUser(user);
            setStudentName(user.displayName || 'Google Student');
          }}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/70 dark:bg-stone-950 font-sans flex flex-col justify-between transition-colors duration-200 relative overflow-hidden">
      {/* Decorative Cosmic Ambient Glow Blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] rounded-full bg-violet-500/8 dark:bg-violet-600/12 blur-[130px] pointer-events-none z-0 animate-float-1" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-pink-500/8 dark:bg-pink-600/10 blur-[130px] pointer-events-none z-0 animate-float-2" />

      {/* Header bar */}
      <header className="sticky top-0 bg-white/80 dark:bg-stone-900/85 backdrop-blur-md border-b border-slate-100 dark:border-stone-800 z-50 shadow-xs print:hidden transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            
            {/* Branding Logo */}
            <div className="flex items-center gap-2.5 cursor-pointer z-10" onClick={() => setActiveTab(courses.length > 0 ? 'library' : 'create')}>
              <div className="w-9 h-9 bg-cosmic-gradient rounded-xl flex items-center justify-center text-white shadow-lg shadow-violet-500/20">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <span className="font-black text-slate-900 dark:text-stone-50 tracking-tight text-lg block leading-none bg-gradient-to-r from-violet-600 via-indigo-600 to-fuchsia-500 dark:from-violet-400 dark:via-indigo-300 dark:to-pink-400 text-transparent bg-clip-text">Coursify AI</span>
                <span className="text-[9px] font-black uppercase text-slate-400 dark:text-stone-500 tracking-widest mt-0.5 block leading-none">Bespoke Curriculums</span>
              </div>
            </div>

            {/* Navigation Tabs */}
            <nav className="flex items-center gap-1 sm:gap-2 z-10">
              <button
                onClick={() => setActiveTab('create')}
                className={`flex items-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'create'
                    ? 'bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-100/50 dark:border-violet-900/30'
                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50 dark:text-stone-400 dark:hover:text-stone-100 dark:hover:bg-stone-800'
                }`}
              >
                <PlusCircle className="w-4 h-4" />
                <span className="hidden sm:inline">New Course</span>
              </button>

              <button
                onClick={() => setActiveTab('library')}
                className={`flex items-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'library'
                    ? 'bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-100/50 dark:border-violet-900/30'
                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50 dark:text-stone-400 dark:hover:text-stone-100 dark:hover:bg-stone-800'
                }`}
              >
                <Library className="w-4 h-4" />
                <span>Dashboard</span>
                {courses.length > 0 && (
                  <span className="ml-1 bg-violet-100 dark:bg-violet-950 text-violet-700 dark:text-violet-400 rounded-full px-1.5 py-0.5 text-[9px] font-bold">
                    {courses.length}
                  </span>
                )}
              </button>

              {activeCourse && (
                <button
                  onClick={() => setActiveTab('viewer')}
                  className={`flex items-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    activeTab === 'viewer'
                      ? 'bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-100/50 dark:border-violet-900/30'
                      : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50 dark:text-stone-400 dark:hover:text-stone-100 dark:hover:bg-stone-800'
                  }`}
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Workspace</span>
                </button>
              )}

              {/* Premium upgrade or status crown */}
              {subscription === 'free' ? (
                <button
                  onClick={() => setActiveTab('subscription')}
                  className={`flex items-center gap-1.5 py-2 px-3.5 rounded-xl text-xs font-black tracking-tight cursor-pointer transition-all ${
                    activeTab === 'subscription'
                      ? 'bg-amber-100 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-900/50'
                      : 'bg-gradient-to-r from-amber-500 via-violet-600 to-fuchsia-600 hover:scale-[1.02] text-white shadow-sm'
                  }`}
                >
                  <Crown className="w-3.5 h-3.5 fill-amber-300 stroke-amber-500" />
                  <span>Go Pro</span>
                </button>
              ) : (
                <button
                  onClick={() => setActiveTab('subscription')}
                  className="flex items-center gap-1.5 py-2 px-3 bg-gradient-to-r from-violet-950 to-indigo-950 text-white rounded-xl text-xs font-bold border border-violet-800 dark:border-violet-700 shadow-sm shadow-violet-500/10 cursor-pointer"
                >
                  <Crown className="w-3.5 h-3.5 text-amber-400 fill-amber-400 animate-pulse" />
                  <span className="bg-gradient-to-r from-amber-200 via-amber-300 to-yellow-400 text-transparent bg-clip-text font-extrabold uppercase tracking-wide text-[9px]">Pro Active</span>
                </button>
              )}

              {/* Dark Mode Toggle */}
              <button
                onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
                className="p-2 rounded-xl text-slate-500 hover:text-slate-950 dark:text-stone-400 dark:hover:text-stone-50 hover:bg-slate-100 dark:hover:bg-stone-800 transition-all cursor-pointer mr-0.5"
                title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
              >
                {theme === 'light' ? <Moon className="w-4 h-4 text-slate-600" /> : <Sun className="w-4 h-4 text-amber-400" />}
              </button>

              {/* Login / Auth Portal Trigger */}
              {currentUser ? (
                <div className="flex items-center gap-1.5 border border-slate-100 dark:border-stone-800 bg-slate-50/50 dark:bg-stone-800/30 rounded-xl py-1 px-1.5 md:pl-1.5 md:pr-2.5 transition-all">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-violet-600 to-indigo-600 text-white text-[9px] font-black flex items-center justify-center shadow-xs">
                    {studentName ? studentName.substring(0, 2).toUpperCase() : 'ST'}
                  </div>
                  <div className="text-left hidden md:block max-w-[85px] truncate">
                    <span className="text-[10px] font-extrabold text-slate-800 dark:text-stone-100 leading-none block truncate">{studentName}</span>
                    <span className="text-[8px] font-bold text-emerald-500 dark:text-emerald-400 uppercase tracking-wider leading-none block mt-0.5">Synced</span>
                  </div>
                  <button 
                    onClick={() => auth.signOut()}
                    className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50/50 dark:hover:bg-rose-950/20 transition-all cursor-pointer"
                    title="Sign Out"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setIsAuthPortalOpen(true)}
                  className="flex items-center gap-1.5 py-2 px-3 bg-violet-50 dark:bg-violet-950/30 border border-violet-100 dark:border-violet-900/30 text-violet-600 dark:text-violet-400 rounded-xl text-xs font-extrabold cursor-pointer hover:bg-violet-100 dark:hover:bg-violet-950/50 transition-all"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Sign In</span>
                </button>
              )}
            </nav>

            {/* Student gamified metrics */}
            <div className="hidden md:flex items-center gap-4 border-l border-slate-100 dark:border-stone-800 pl-4">
              <div className="flex items-center gap-1 text-amber-500 font-semibold" title="Daily streak counter">
                <Flame className="w-4 h-4 fill-amber-500" />
                <span className="text-xs">{streakCount} Day Streak</span>
              </div>

              <div className="flex items-center gap-1.5 text-slate-600 dark:text-stone-300" title="Credit Coins Balance">
                <Coins className="w-4 h-4 text-amber-500 fill-amber-500/20" />
                <div className="text-left">
                  <span className="text-[9px] text-slate-400 dark:text-stone-500 font-extrabold block leading-none">CREDIT COINS</span>
                  <span className="text-xs font-black block leading-none mt-0.5">{coins} coins</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </header>

      {/* Email Verification Alert Banner */}
      {currentUser && !currentUser.emailVerified && (
        <div className="bg-amber-500/10 dark:bg-amber-500/5 border-b border-amber-200 dark:border-amber-900/30 text-amber-800 dark:text-amber-300 py-3 z-40 relative shadow-sm transition-all">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-semibold">
            <div className="flex flex-col gap-1.5 w-full sm:w-auto">
              <div className="flex items-center gap-2.5">
                <span className="flex h-2.5 w-2.5 rounded-full bg-amber-500 animate-ping shrink-0" />
                <p>
                  Your email <span className="font-bold underline text-stone-900 dark:text-stone-100">{currentUser.email}</span> is not verified yet. Please verify your email to secure your account.
                </p>
              </div>
              
              {verificationMessage && (
                <div className="p-2 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-lg text-[11px] font-bold mt-1 max-w-xl">
                  ✓ {verificationMessage}
                </div>
              )}
              
              {verificationError && (
                <div className="p-2 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/30 text-rose-600 dark:text-rose-400 rounded-lg text-[11px] font-bold mt-1 max-w-xl">
                  ✗ {verificationError}
                </div>
              )}
            </div>
            
            <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-end">
              <button
                onClick={handleResendVerification}
                disabled={verificationLoading || verificationEmailSent}
                className="bg-amber-100 hover:bg-amber-200 dark:bg-amber-900/40 dark:hover:bg-amber-900/60 text-amber-900 dark:text-amber-100 px-3 py-1.5 rounded-xl text-[11px] font-extrabold transition-all disabled:opacity-50 cursor-pointer shadow-xs"
              >
                {verificationEmailSent ? 'Verification Sent!' : verificationLoading ? 'Sending...' : 'Resend Email'}
              </button>
              <button
                onClick={handleCheckVerificationStatus}
                disabled={verificationLoading}
                className="bg-violet-600 hover:bg-violet-700 text-white px-3 py-1.5 rounded-xl text-[11px] font-extrabold transition-all disabled:opacity-50 cursor-pointer shadow-xs"
              >
                {verificationLoading ? 'Checking...' : 'Check Status'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Container Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto flex flex-col justify-center">
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <AnimatePresence mode="wait">
            {activeTab === 'create' && (
              <motion.div
                key="create"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25, ease: 'easeInOut' }}
              >
                <CourseCreator onCourseGenerated={handleCourseGenerated} coins={coins} onDeductCoins={onDeductCoins} />
              </motion.div>
            )}

            {activeTab === 'library' && (
              <motion.div
                key="library"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25, ease: 'easeInOut' }}
              >
                <CourseLibrary
                  courses={courses}
                  onSelectCourse={handleSelectCourse}
                  onDeleteCourse={handleDeleteCourse}
                  onCreateNewClick={() => setActiveTab('create')}
                  streakCount={streakCount}
                  hasCheckedInToday={hasCheckedInToday}
                  onCheckIn={handleCheckIn}
                  onSimulateYesterday={handleSimulateYesterday}
                  streakHistory={streakHistory}
                  currentUser={currentUser}
                  currentUserName={studentName}
                  currentUserCoins={coins}
                />
              </motion.div>
            )}

            {activeTab === 'viewer' && activeCourse && (
              <motion.div
                key="viewer"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25, ease: 'easeInOut' }}
              >
                <CourseViewer
                  course={activeCourse}
                  onBackToLibrary={() => setActiveTab('library')}
                  onUpdateCourse={handleUpdateCourse}
                  isPremium={subscription === 'pro'}
                  onUpgradeClick={() => setActiveTab('subscription')}
                  initialTab={viewerInitialTab}
                  onDeleteCourse={handleDeleteCourse}
                />
              </motion.div>
            )}

            {activeTab === 'subscription' && (
              <motion.div
                key="subscription"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25, ease: 'easeInOut' }}
              >
                <Subscription
                  currentPlan={subscription}
                  onUpgrade={handleUpgrade}
                  onClose={() => setActiveTab('library')}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Elegant footer */}
      <footer className="bg-white dark:bg-stone-900 border-t border-slate-100 dark:border-stone-800 py-6 text-center text-slate-400 dark:text-stone-500 text-xs font-semibold tracking-wide print:hidden transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-3">
          <span>&copy; {new Date().getFullYear()} Coursify AI. All Rights Reserved.</span>
          <div className="flex gap-4 text-slate-400 dark:text-stone-500 font-medium">
            <span>Powered by Gemini 2.5 Flash</span>
            <span>&bull;</span>
            <span>Instant Pedagogy Engine</span>
          </div>
        </div>
      </footer>

      {/* Authentication Portal Modal */}
      <AuthPortal 
        isOpen={isAuthPortalOpen} 
        onClose={() => setIsAuthPortalOpen(false)} 
        onAuthSuccess={(user) => {
          setCurrentUser(user);
          setStudentName(user.displayName || 'Google Student');
        }}
      />
    </div>
  );
}
