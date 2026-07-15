import React, { useEffect, useState } from 'react';
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Trophy, Medal, Coins, Crown, User, ArrowUp, RefreshCw, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

interface LeaderboardUser {
  uid: string;
  name: string;
  coins: number;
  isCurrentUser?: boolean;
}

// Visual premium fallback competitors to ensure the board is vibrant on day one
const FALLBACK_LEADERS: LeaderboardUser[] = [
  { uid: 'bot_1', name: 'Zainab Ahmed', coins: 280 },
  { uid: 'bot_2', name: 'Aakash Sharma', coins: 215 },
  { uid: 'bot_3', name: 'Sarah Connor', coins: 175 },
  { uid: 'bot_4', name: 'Elena Rostova', coins: 140 },
  { uid: 'bot_5', name: 'Marcus Aurelius', coins: 90 },
];

interface LeaderboardProps {
  currentUser: any | null;
  currentUserName?: string;
  currentUserCoins: number;
}

export default function Leaderboard({ currentUser, currentUserName, currentUserCoins }: LeaderboardProps) {
  const [leaders, setLeaders] = useState<LeaderboardUser[]>(FALLBACK_LEADERS);
  const [loading, setLoading] = useState<boolean>(true);
  const [userRank, setUserRank] = useState<number | null>(null);

  const fetchLeaderboard = async () => {
    setLoading(true);
    try {
      const usersRef = collection(db, 'users');
      // Query top 100 users to find the logged-in user's rank as well
      const q = query(usersRef, orderBy('coins', 'desc'), limit(50));
      const querySnapshot = await getDocs(q);
      
      const dbUsers: LeaderboardUser[] = [];
      querySnapshot.forEach((docSnap) => {
        const data = docSnap.data();
        if (data.name && typeof data.coins === 'number') {
          dbUsers.push({
            uid: docSnap.id,
            name: data.name,
            coins: data.coins,
            isCurrentUser: currentUser ? docSnap.id === currentUser.uid : false
          });
        }
      });

      // If current user is logged in but not in the fetched DB users list (e.g. newly created/synced local user)
      if (currentUser && !dbUsers.some(u => u.uid === currentUser.uid)) {
        dbUsers.push({
          uid: currentUser.uid,
          name: currentUserName || currentUser.displayName || 'You',
          coins: currentUserCoins,
          isCurrentUser: true
        });
      }

      // Merge with fallback competitors if there are fewer than 5 real users
      let combined = [...dbUsers];
      FALLBACK_LEADERS.forEach(fallback => {
        // Prevent duplicate fallback names or uids
        if (!combined.some(u => u.uid === fallback.uid || u.name.toLowerCase() === fallback.name.toLowerCase())) {
          combined.push(fallback);
        }
      });

      // Sort by coins descending
      combined.sort((a, b) => b.coins - a.coins);

      // Assign current user coins dynamically if they match by UID
      if (currentUser) {
        combined = combined.map(u => {
          if (u.uid === currentUser.uid) {
            return { ...u, name: currentUserName || u.name, coins: currentUserCoins, isCurrentUser: true };
          }
          return u;
        });
        // Sort again in case current user's updated coins changed their order
        combined.sort((a, b) => b.coins - a.coins);
      }

      // Calculate ranks
      const top5 = combined.slice(0, 5);
      setLeaders(top5);

      // Find current user's absolute rank
      if (currentUser) {
        const rankIndex = combined.findIndex(u => u.uid === currentUser.uid);
        if (rankIndex !== -1) {
          setUserRank(rankIndex + 1);
        }
      } else {
        setUserRank(null);
      }
    } catch (err: any) {
      if (err?.message?.includes('offline') || err?.code === 'unavailable') {
        console.warn('Firestore is offline, loading fallback leaderboard competitors.');
      } else {
        console.error('Error fetching leaderboard:', err);
      }
      // Fallback state logic with the active user injected gracefully
      let fallbackCombined = [...FALLBACK_LEADERS];
      if (currentUser) {
        const userObj: LeaderboardUser = {
          uid: currentUser.uid,
          name: currentUserName || 'You',
          coins: currentUserCoins,
          isCurrentUser: true
        };
        if (!fallbackCombined.some(u => u.uid === currentUser.uid)) {
          fallbackCombined.push(userObj);
        } else {
          fallbackCombined = fallbackCombined.map(u => u.uid === currentUser.uid ? userObj : u);
        }
      }
      fallbackCombined.sort((a, b) => b.coins - a.coins);
      setLeaders(fallbackCombined.slice(0, 5));
      if (currentUser) {
        const rankIndex = fallbackCombined.findIndex(u => u.uid === currentUser.uid);
        setUserRank(rankIndex !== -1 ? rankIndex + 1 : null);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
  }, [currentUser, currentUserCoins, currentUserName]);

  const getRankBadge = (rank: number) => {
    switch (rank) {
      case 1:
        return (
          <div className="w-6 h-6 bg-gradient-to-tr from-yellow-400 via-amber-400 to-yellow-500 rounded-full flex items-center justify-center text-white shadow-xs">
            <Crown className="w-3.5 h-3.5 fill-white/20 stroke-[2.5]" />
          </div>
        );
      case 2:
        return (
          <div className="w-6 h-6 bg-gradient-to-tr from-slate-300 to-slate-400 rounded-full flex items-center justify-center text-white shadow-xs">
            <Medal className="w-3.5 h-3.5 fill-white/10" />
          </div>
        );
      case 3:
        return (
          <div className="w-6 h-6 bg-gradient-to-tr from-amber-600 to-amber-700 rounded-full flex items-center justify-center text-white shadow-xs">
            <Medal className="w-3.5 h-3.5 fill-white/10" />
          </div>
        );
      default:
        return (
          <div className="w-6 h-6 bg-slate-100 dark:bg-stone-800 rounded-full flex items-center justify-center text-slate-500 dark:text-stone-400 text-xs font-black">
            {rank}
          </div>
        );
    }
  };

  return (
    <div id="leaderboard_section" className="premium-glass-card premium-glow-shadow rounded-2xl p-5 flex flex-col justify-between h-full relative overflow-hidden transition-colors duration-200">
      {/* Title / Header */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-1.5">
            <div className="p-1.5 bg-violet-50 dark:bg-violet-950/30 rounded-lg">
              <Trophy className="w-4 h-4 text-violet-600 dark:text-violet-400" />
            </div>
            <div>
              <h3 className="text-xs font-black text-slate-900 dark:text-stone-100 uppercase tracking-wider">Top Learners</h3>
              <span className="text-[10px] text-slate-400 dark:text-stone-500 font-bold block leading-none mt-0.5">GLOBAL LEADERBOARD</span>
            </div>
          </div>

          <button 
            onClick={fetchLeaderboard}
            disabled={loading}
            className={`p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-stone-200 hover:bg-slate-50 dark:hover:bg-stone-800 transition-all ${loading ? 'animate-spin' : ''}`}
            title="Refresh Leaderboard"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Leaders List */}
        <div className="space-y-2.5">
          {leaders.map((user, idx) => {
            const rank = idx + 1;
            return (
              <div 
                key={user.uid}
                className={`flex items-center justify-between p-2.5 rounded-xl border transition-all ${
                  user.isCurrentUser
                    ? 'bg-violet-500/5 dark:bg-violet-500/10 border-violet-200 dark:border-violet-900/40 shadow-xs'
                    : 'bg-slate-50/50 dark:bg-stone-900/30 border-transparent hover:border-slate-100 dark:hover:border-stone-800/80'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  {getRankBadge(rank)}
                  <div className="min-w-0">
                    <span className={`text-xs font-extrabold block truncate ${
                      user.isCurrentUser 
                        ? 'text-violet-700 dark:text-violet-400' 
                        : 'text-slate-800 dark:text-stone-200'
                    }`}>
                      {user.name}
                      {user.isCurrentUser && (
                        <span className="ml-1 text-[8px] bg-violet-100 dark:bg-violet-950/40 text-violet-700 dark:text-violet-400 font-black px-1 py-0.2 rounded-sm uppercase">You</span>
                      )}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0 font-bold text-xs text-slate-600 dark:text-stone-400">
                  <Coins className="w-3.5 h-3.5 text-amber-500" />
                  <span className="font-black text-slate-800 dark:text-stone-200">{user.coins}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Current User ranking banner (sticky fallback at bottom if they aren't in Top 5) */}
      {currentUser && userRank !== null && userRank > 5 && (
        <div className="mt-4 pt-3 border-t border-dashed border-slate-100 dark:border-stone-800">
          <div className="flex items-center justify-between p-2.5 bg-indigo-50/50 dark:bg-indigo-950/10 border border-indigo-100/40 dark:border-indigo-950/30 rounded-xl">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-6 h-6 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 rounded-full flex items-center justify-center text-[10px] font-black">
                #{userRank}
              </div>
              <div className="min-w-0">
                <span className="text-[10px] text-slate-400 dark:text-stone-500 font-extrabold block leading-none uppercase">Your Rank</span>
                <span className="text-xs font-extrabold text-indigo-700 dark:text-indigo-400 truncate block mt-0.5">{currentUserName || 'You'}</span>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0 font-bold text-xs text-slate-600 dark:text-stone-400">
              <Coins className="w-3.5 h-3.5 text-amber-500" />
              <span className="font-black text-indigo-700 dark:text-indigo-400">{currentUserCoins}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
