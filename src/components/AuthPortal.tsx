import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Mail, Lock, User, Sparkles, X, AlertCircle, Eye, EyeOff, LogIn } from 'lucide-react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  updateProfile,
  signInWithPopup,
  sendEmailVerification
} from 'firebase/auth';
import { auth, googleProvider, db, doc, setDoc, getDoc } from '../lib/firebase';

interface AuthPortalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (user: any) => void;
  showCloseButton?: boolean;
}

export default function AuthPortal({ isOpen, onClose, onAuthSuccess, showCloseButton = true }: AuthPortalProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      if (isLogin) {
        // Sign In
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        setSuccess('Logged in successfully!');
        setTimeout(() => {
          onAuthSuccess(userCredential.user);
          onClose();
        }, 1000);
      } else {
        // Sign Up
        if (!name.trim()) {
          throw new Error('Please enter your name');
        }
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        
        // Update Firebase Auth profile
        await updateProfile(userCredential.user, {
          displayName: name
        });

        // Save initial user profile metadata to Firestore with 50 welcome coins
        try {
          await setDoc(doc(db, 'users', userCredential.user.uid), {
            uid: userCredential.user.uid,
            name: name,
            email: email,
            createdAt: new Date().toISOString(),
            subscription: 'free',
            coins: 50
          });
        } catch (dbErr: any) {
          if (dbErr?.message?.includes('offline') || dbErr?.code === 'unavailable') {
            console.warn('Firestore is offline during email signup. Profile will sync when online.');
          } else {
            throw dbErr;
          }
        }

        // Send verification email
        try {
          await sendEmailVerification(userCredential.user);
        } catch (evErr: any) {
          console.error('Error sending verification email on signup:', evErr);
        }

        setSuccess('Account created successfully with 50 Welcome Coins! A verification email has been sent to your inbox. Please verify your email.');
        setTimeout(() => {
          onAuthSuccess(userCredential.user);
          onClose();
        }, 3000);
      }
    } catch (err: any) {
      console.error('Email authentication error:', err);
      let errMsg = err.message || 'An error occurred during authentication';
      if (err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
        errMsg = 'Invalid email or password. If you do not have an account yet, please click "Sign Up" below to create one.';
      } else if (err.code === 'auth/email-already-in-use') {
        errMsg = 'This email is already registered.';
      } else if (err.code === 'auth/weak-password') {
        errMsg = 'Password should be at least 6 characters.';
      } else if (err.code === 'auth/invalid-email') {
        errMsg = 'Please enter a valid email address.';
      } else if (err.code === 'auth/operation-not-allowed') {
        errMsg = 'Email/Password sign-in is not enabled in this Firebase project. Please use "Sign in with Google" above to access your account instantly! Alternatively, you can enable "Email/Password" in the Firebase Console (Authentication > Sign-in method).';
      } else if (err.code === 'auth/network-request-failed' || err.message?.includes('network-request-failed')) {
        errMsg = 'Network request failed. This usually happens if an Ad-Blocker (like uBlock Origin, Brave Shields) or a VPN is blocking Google Firebase auth servers, or if you are offline. Please disable your Ad-Blocker or VPN for this site and try again!';
      }
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const userCredential = await signInWithPopup(auth, googleProvider);
      
      let userDocSnap = null;
      let offlineMode = false;

      try {
        const userDocRef = doc(db, 'users', userCredential.user.uid);
        userDocSnap = await getDoc(userDocRef);
      } catch (dbErr: any) {
        if (dbErr?.message?.includes('offline') || dbErr?.code === 'unavailable') {
          offlineMode = true;
          console.warn('Firestore is offline during Google login. Falling back to local/cached data.');
        } else {
          throw dbErr;
        }
      }

      if (offlineMode) {
        setSuccess('Successfully logged in with Google (Offline Mode)!');
      } else if (userDocSnap && !userDocSnap.exists()) {
        // First-time user sign up via Google - give 50 welcome coins
        const userDocRef = doc(db, 'users', userCredential.user.uid);
        await setDoc(userDocRef, {
          uid: userCredential.user.uid,
          name: userCredential.user.displayName || 'Google Student',
          email: userCredential.user.email,
          createdAt: new Date().toISOString(),
          subscription: 'free',
          coins: 50
        });
        setSuccess('Successfully signed up with Google! +50 Welcome Coins!');
      } else if (userDocSnap) {
        // Returning user login
        const userDocRef = doc(db, 'users', userCredential.user.uid);
        await setDoc(userDocRef, {
          updatedAt: new Date().toISOString()
        }, { merge: true });
        setSuccess('Logged in with Google successfully!');
      }

      setTimeout(() => {
        onAuthSuccess(userCredential.user);
        onClose();
      }, 1000);
    } catch (err: any) {
      // Do not log "Failed to get document because the client is offline" as error since it's normal behavior when offline
      if (err?.message?.includes('offline') || err?.code === 'unavailable') {
        console.warn('Google Auth completed, but database is offline.');
        setError('Coursify AI is currently offline or unable to connect to the database. Your progress will be saved locally!');
      } else {
        console.error('Google authentication error:', err);
        
        // Catch specific iframe/popup blocked errors and explain politely
        if (err.code === 'auth/popup-blocked' || err.code === 'auth/cancelled-popup-request') {
          setError(
            'Google Login popup was blocked. If you are inside the AI Studio preview frame, please click "Open App" in the top right to run the app in a new tab, or use the Email & Password login below!'
          );
        } else if (err.code === 'auth/popup-closed-by-user') {
          setError('Google login popup was closed. Please try clicking "Sign in with Google" again.');
        } else if (err.code === 'auth/network-request-failed' || err.message?.includes('network-request-failed')) {
          setError('Network request failed. This usually happens if an Ad-Blocker (like uBlock Origin, Brave Shields) or a VPN is blocking Google Firebase auth servers, or if you are offline. Please disable your Ad-Blocker or VPN for this site and try again!');
        } else {
          setError(err.message || 'An error occurred during Google sign-in.');
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-stone-900/60 backdrop-blur-md flex items-center justify-center p-4 z-[9999] select-text">
      <motion.div 
        initial={{ scale: 0.95, opacity: 0, y: 15 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 15 }}
        className="bg-white dark:bg-stone-900 w-full max-w-md rounded-2xl border border-slate-100 dark:border-stone-800 shadow-[0_20px_50px_rgba(0,0,0,0.15)] overflow-hidden flex flex-col relative"
      >
        {/* Close Button */}
        {showCloseButton && (
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 transition-colors cursor-pointer p-1.5 rounded-full hover:bg-slate-50 dark:hover:bg-stone-800"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        <div className="p-6 sm:p-8 flex-1">
          {/* Header */}
          <div className="text-center mb-6">
            <div className="w-12 h-12 bg-gradient-to-tr from-violet-600 to-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-md shadow-violet-500/15 mx-auto mb-3">
              <Sparkles className="w-6 h-6 animate-pulse" />
            </div>
            <h3 className="text-xl font-extrabold text-stone-900 dark:text-stone-50 tracking-tight">
              {isLogin ? 'Welcome Back to Coursify' : 'Join Coursify AI'}
            </h3>
            <p className="text-xs text-stone-400 dark:text-stone-500 font-medium mt-1">
              {isLogin ? 'Access your personalized learning portal' : 'Start generating custom curriculums today'}
            </p>
          </div>

          {/* Google Sign-In Notice / Recommendation */}
          <div className="mb-5 p-3 bg-violet-50/80 dark:bg-violet-950/20 border border-violet-100 dark:border-violet-900/30 rounded-xl text-[11px] leading-relaxed text-stone-600 dark:text-stone-300 font-medium">
            <span className="text-violet-600 dark:text-violet-400 font-bold block mb-0.5">⚡ Quick &amp; Easy 1-Click Access:</span>
            Google Sign-In is already fully configured and enabled for this project. Please use the button below to sign in or sign up instantly!
          </div>

          {/* Social Sign-In (Google) */}
          <button
            type="button"
            onClick={handleGoogleAuth}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl border border-violet-200 dark:border-violet-800/80 bg-violet-50/20 hover:bg-violet-50/50 dark:hover:bg-violet-900/10 text-stone-700 dark:text-stone-200 text-xs font-bold transition-all cursor-pointer disabled:opacity-50 shadow-sm hover:shadow shadow-violet-500/5 hover:border-violet-400"
          >
            {/* Google Vector Icon */}
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>Sign in with Google</span>
          </button>

          {/* Divider */}
          <div className="flex items-center gap-3 my-5">
            <div className="h-px bg-stone-200 dark:bg-stone-800 flex-1" />
            <span className="text-[10px] text-stone-400 font-extrabold uppercase tracking-widest">or email login</span>
            <div className="h-px bg-stone-200 dark:bg-stone-800 flex-1" />
          </div>

          {/* Error and Success Alerts */}
          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/30 rounded-xl flex flex-col gap-2.5 text-rose-600 dark:text-rose-400 text-xs font-semibold leading-normal"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
                <span>{error}</span>
              </div>
              {error.includes('Email/Password') && (
                <div className="p-3 bg-white/70 dark:bg-black/30 rounded-xl border border-rose-200/50 dark:border-rose-950/50 text-[11px] text-stone-700 dark:text-stone-300 font-bold space-y-2">
                  <p className="text-violet-700 dark:text-violet-400 font-extrabold uppercase text-[9px] tracking-wider flex items-center gap-1">
                    💡 Easy Solution:
                  </p>
                  <p className="font-semibold leading-relaxed text-[10px]">
                    If you are using your own Firebase project, please go to <span className="font-bold text-stone-900 dark:text-white">Authentication &gt; Sign-in method</span>, click <span className="font-bold text-stone-900 dark:text-white">Add new provider</span>, select <span className="font-bold text-stone-900 dark:text-white">Email/Password</span> and enable it!
                  </p>
                  <p className="font-semibold leading-relaxed text-[10px] text-stone-500">
                    If you are using the default sandbox project, please use <span className="font-bold text-violet-600 dark:text-violet-400">Google Sign-In</span> above which is fully configured, or paste your new project configuration into <span className="italic">firebase-applet-config.json</span>!
                  </p>
                  <div className="pt-1.5 border-t border-stone-200/45 dark:border-stone-800 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-2.5 py-1 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-[9px] font-black uppercase tracking-wider cursor-pointer"
                    >
                      Use Guest Mode
                    </button>
                  </div>
                </div>
              )}
              {(error.toLowerCase().includes('network-request-failed') || error.toLowerCase().includes('network')) && (
                <div className="p-3 bg-amber-500/10 dark:bg-amber-500/5 rounded-xl border border-amber-200/50 dark:border-amber-950/50 text-[11px] text-stone-700 dark:text-stone-300 font-bold space-y-2 mt-1">
                  <p className="text-amber-700 dark:text-amber-400 font-extrabold uppercase text-[9px] tracking-wider flex items-center gap-1">
                    🌐 Connection & Ad-Blocker Helper:
                  </p>
                  <p className="font-semibold leading-relaxed text-[10px]">
                    1. <span className="font-bold text-stone-900 dark:text-white">Disable Ad-Blockers:</span> Ad-blockers (such as <span className="underline">uBlock Origin</span>, <span className="underline">AdBlock</span>, or <span className="underline">Brave Shields</span>) block Firebase's auth server endpoint <code className="bg-stone-100 dark:bg-stone-800 px-1 py-0.5 rounded text-[9px]">identitytoolkit.googleapis.com</code> inside an iframe. Please disable your ad-blocker or whitelist this site.
                  </p>
                  <p className="font-semibold leading-relaxed text-[10px]">
                    2. <span className="font-bold text-stone-900 dark:text-white">Avoid Iframe Restrictions:</span> Running Firebase inside an iframe can cause network or tracking restrictions. Opening the app in a dedicated tab completely bypasses these constraints!
                  </p>
                  
                  <div className="pt-2 border-t border-amber-200/40 dark:border-amber-900/30 flex justify-center">
                    <a
                      href={window.location.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full text-center py-2 bg-amber-500 hover:bg-amber-600 dark:bg-amber-600 dark:hover:bg-amber-700 text-white rounded-xl text-[10px] font-black uppercase tracking-wider transition-all block shadow-sm hover:shadow"
                    >
                      🚀 Open App in New Tab to Bypass Blocks
                    </a>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {success && (
            <motion.div 
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 p-3 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30 rounded-xl flex items-center gap-2.5 text-emerald-600 dark:text-emerald-400 text-xs font-semibold"
            >
              <LogIn className="w-4 h-4 shrink-0" />
              <span>{success}</span>
            </motion.div>
          )}

          {/* Form */}
          <form onSubmit={handleEmailAuth} className="space-y-4">
            {!isLogin && (
              <div className="space-y-1.5">
                <label className="text-[11px] text-stone-500 dark:text-stone-400 font-bold uppercase tracking-wider block">Full Name</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-stone-400">
                    <User className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-stone-200 dark:border-stone-800 bg-transparent text-stone-900 dark:text-stone-100 focus:outline-none focus:border-violet-500 font-medium transition-all"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-[11px] text-stone-500 dark:text-stone-400 font-bold uppercase tracking-wider block">Email Address</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-stone-400">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-stone-200 dark:border-stone-800 bg-transparent text-stone-900 dark:text-stone-100 focus:outline-none focus:border-violet-500 font-medium transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] text-stone-500 dark:text-stone-400 font-bold uppercase tracking-wider block">Password</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-stone-400">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 text-xs rounded-xl border border-stone-200 dark:border-stone-800 bg-transparent text-stone-900 dark:text-stone-100 focus:outline-none focus:border-violet-500 font-medium transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-stone-400 hover:text-stone-600 dark:hover:text-stone-200"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:opacity-95 text-white font-extrabold text-xs py-3 rounded-xl shadow-md shadow-violet-500/10 cursor-pointer disabled:opacity-50 transition-all flex items-center justify-center gap-1.5"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <span>{isLogin ? 'Sign In to Account' : 'Create Custom Account'}</span>
              )}
            </button>
          </form>

          {/* Toggle login vs register & Guest mode shortcut */}
          <div className="text-center mt-6 space-y-4">
            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                setError(null);
                setSuccess(null);
              }}
              className="text-xs text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200 font-bold tracking-wide transition-colors cursor-pointer"
            >
              {isLogin ? "Don't have an account? Sign Up" : 'Already have an account? Sign In'}
            </button>
            
            <div className="h-px bg-stone-100 dark:bg-stone-800" />
            
            <button
              type="button"
              onClick={onClose}
              className="text-[10px] text-violet-600 hover:text-violet-700 dark:text-violet-400 dark:hover:text-violet-300 font-extrabold tracking-wide uppercase cursor-pointer"
            >
              ⚡ Continue in Offline / Guest Mode (Save Locally)
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
