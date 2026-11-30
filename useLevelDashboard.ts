import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  DEMO_DATA_CONFIG,
  INITIAL_EARNING_OPPORTUNITIES,
  INITIAL_XP_ACTIVITIES,
  LEVEL_TIERS,
} from '../data/levelData';
import {
  ActivityCategory,
  DashboardViewMode,
  EarningOpportunity,
  GameScoreResult,
  LevelStatus,
  LevelTier,
  XPActivityItem,
} from '../types/level';

const STORAGE_KEY = 'veloop_level_dashboard_state_v1';

interface PersistedState {
  currentXP: number;
  tasksDone: number;
  streakDays: number;
  streakClaimedToday: boolean;
  xpEarnedToday: number;
  veEarnedToday: number;
  totalVEs: number;
  totalGems: number;
  bestGameScore: number;
  activities: XPActivityItem[];
  claimedLevelUps: number[];
}

function getDefaultState(): PersistedState {
  return {
    currentXP: DEMO_DATA_CONFIG.initialXP,
    tasksDone: DEMO_DATA_CONFIG.initialTasksDone,
    streakDays: DEMO_DATA_CONFIG.initialStreakDays,
    streakClaimedToday: false,
    xpEarnedToday: 215,
    veEarnedToday: 35,
    totalVEs: 1240,
    totalGems: 42,
    bestGameScore: DEMO_DATA_CONFIG.initialBestGameScore,
    activities: INITIAL_XP_ACTIVITIES,
    claimedLevelUps: [1, 2, 3, 4, 5],
  };
}

function getCurrentTimeLabel(): string {
  const now = new Date();
  return `Today, ${now.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  })}`;
}

export function useLevelDashboard() {
  const [state, setState] = useState<PersistedState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as PersistedState;
        if (typeof parsed.currentXP === 'number') {
          return parsed;
        }
      }
    } catch {
      // Fallback safely to demo defaults
    }
    return getDefaultState();
  });

  const [viewMode, setViewMode] = useState<DashboardViewMode>('live');
  const [activityFilter, setActivityFilter] = useState<ActivityCategory>('all');
  const [pendingLevelUp, setPendingLevelUp] = useState<LevelTier | null>(null);
  const [selectedRoadmapLevel, setSelectedRoadmapLevel] = useState<LevelTier | null>(
    null
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const currentTier = useMemo(() => {
    const found = [...LEVEL_TIERS]
      .reverse()
      .find((tier) => state.currentXP >= tier.minXP);
    return found ?? LEVEL_TIERS[0];
  }, [state.currentXP]);

  const nextTier = useMemo(() => {
    return (
      LEVEL_TIERS.find((tier) => tier.level === currentTier.level + 1) ?? null
    );
  }, [currentTier.level]);

  const xpProgress = useMemo(() => {
    const targetXP = nextTier ? currentTier.requiredXP : currentTier.requiredXP;
    const span = Math.max(1, targetXP - currentTier.minXP);
    const gainedInTier = Math.max(0, state.currentXP - currentTier.minXP);
    const overallPercent = Math.min(
      100,
      Math.round((state.currentXP / targetXP) * 100)
    );
    const tierPercent = Math.min(100, Math.round((gainedInTier / span) * 100));
    const xpRemaining = Math.max(0, targetXP - state.currentXP);

    return {
      currentXP: state.currentXP,
      targetXP,
      xpRemaining,
      overallPercent,
      tierPercent,
    };
  }, [currentTier, nextTier, state.currentXP]);

  const roadmapWithStatus = useMemo(() => {
    return LEVEL_TIERS.map((tier) => {
      let status: LevelStatus = 'locked';
      if (tier.level < currentTier.level) {
        status = 'completed';
      } else if (tier.level === currentTier.level) {
        status = 'current';
      } else if (nextTier && tier.level === nextTier.level) {
        status = 'next';
      }
      return {
        ...tier,
        status,
      };
    });
  }, [currentTier.level, nextTier]);

  const earningOpportunities: EarningOpportunity[] = useMemo(() => {
    return INITIAL_EARNING_OPPORTUNITIES.map((item) => {
      if (item.id === 'streak-bonus' && state.streakClaimedToday) {
        return {
          ...item,
          status: 'completed',
          ctaLabel: 'Claimed Today',
        };
      }
      return item;
    });
  }, [state.streakClaimedToday]);

  const filteredActivities = useMemo(() => {
    if (viewMode === 'empty') return [];
    if (activityFilter === 'all') return state.activities;
    return state.activities.filter((a) => a.category === activityFilter);
  }, [activityFilter, state.activities, viewMode]);

  const applyXPAndRewards = useCallback(
    (
      xpDelta: number,
      veDelta: number,
      title: string,
      category: Exclude<ActivityCategory, 'all'>,
      extra?: { incrementTasks?: boolean; markStreakClaimed?: boolean }
    ) => {
      setState((prev) => {
        const nextXP = prev.currentXP + xpDelta;
        const prevTier =
          [...LEVEL_TIERS].reverse().find((t) => prev.currentXP >= t.minXP) ??
          LEVEL_TIERS[0];
        const unlockedTier =
          [...LEVEL_TIERS].reverse().find((t) => nextXP >= t.minXP) ??
          LEVEL_TIERS[0];

        let bonusVEs = 0;
        let bonusGems = 0;
        const updatedClaimed = [...prev.claimedLevelUps];

        if (
          unlockedTier.level > prevTier.level &&
          !updatedClaimed.includes(unlockedTier.level)
        ) {
          updatedClaimed.push(unlockedTier.level);
          if (unlockedTier.primaryReward.type === 'VEs') {
            bonusVEs += unlockedTier.primaryReward.amount;
          } else if (unlockedTier.primaryReward.type === 'Gems') {
            bonusGems += unlockedTier.primaryReward.amount;
          }
          if (unlockedTier.bonusReward?.type === 'VEs') {
            bonusVEs += unlockedTier.bonusReward.amount;
          } else if (unlockedTier.bonusReward?.type === 'Gems') {
            bonusGems += unlockedTier.bonusReward.amount;
          }
          window.setTimeout(() => {
            setPendingLevelUp(unlockedTier);
          }, 260);
        }

        const newActivity: XPActivityItem = {
          id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          title,
          category,
          xpAmount: xpDelta,
          veAmount: veDelta > 0 ? veDelta : undefined,
          timestamp: getCurrentTimeLabel(),
          isDemo: true,
        };

        return {
          ...prev,
          currentXP: nextXP,
          xpEarnedToday: prev.xpEarnedToday + xpDelta,
          veEarnedToday: prev.veEarnedToday + veDelta,
          totalVEs: prev.totalVEs + veDelta + bonusVEs,
          totalGems: prev.totalGems + bonusGems,
          tasksDone: extra?.incrementTasks
            ? Math.min(DEMO_DATA_CONFIG.totalDailyTasks, prev.tasksDone + 1)
            : prev.tasksDone,
          streakDays: extra?.markStreakClaimed
            ? prev.streakDays + 1
            : prev.streakDays,
          streakClaimedToday: extra?.markStreakClaimed
            ? true
            : prev.streakClaimedToday,
          activities: [newActivity, ...prev.activities].slice(0, 20),
          claimedLevelUps: updatedClaimed,
        };
      });
    },
    []
  );

  const completeEarningAction = useCallback(
    (item: EarningOpportunity) => {
      if (item.status === 'coming-soon') {
        showToast(`${item.title} is a planned concept marked Coming Soon.`);
        return;
      }
      if (item.id === 'streak-bonus' && state.streakClaimedToday) {
        showToast('Today’s streak bonus has already been claimed.');
        return;
      }

      const categoryMap: Record<string, Exclude<ActivityCategory, 'all'>> = {
        'watch-ad': 'watch',
        'daily-task': 'tasks',
        'refer-friend': 'referrals',
        'streak-claim': 'streaks',
      };

      const category = categoryMap[item.actionType] ?? 'tasks';
      applyXPAndRewards(
        item.xpValue,
        item.veValue ?? 0,
        item.title,
        category,
        {
          incrementTasks: item.actionType === 'daily-task',
          markStreakClaimed: item.actionType === 'streak-claim',
        }
      );

      showToast(
        `+${item.xpValue} XP${item.veValue ? ` and +${item.veValue} VEs` : ''} added from ${item.title}.`
      );
    },
    [applyXPAndRewards, showToast, state.streakClaimedToday]
  );

  const recordGameResult = useCallback(
    (result: Omit<GameScoreResult, 'isNewBest'>): GameScoreResult => {
      const isNewBest = result.score > state.bestGameScore;
      setState((prev) => ({
        ...prev,
        bestGameScore: Math.max(prev.bestGameScore, result.score),
      }));

      applyXPAndRewards(
        result.xpEarned,
        result.veEarned,
        'XP Catcher Challenge',
        'games'
      );

      return {
        ...result,
        isNewBest,
      };
    },
    [applyXPAndRewards, state.bestGameScore]
  );

  const triggerNextLevelPreview = useCallback(() => {
    const target = nextTier ?? currentTier;
    setPendingLevelUp(target);
  }, [currentTier, nextTier]);

  const claimPendingLevelUp = useCallback(() => {
    if (!pendingLevelUp) return;
    const tier = pendingLevelUp;
    setPendingLevelUp(null);

    // If user triggered preview before reaching threshold, advance XP cleanly to threshold
    setState((prev) => {
      if (prev.currentXP >= tier.minXP) return prev;
      return {
        ...prev,
        currentXP: tier.minXP,
        totalVEs:
          prev.totalVEs +
          (tier.primaryReward.type === 'VEs' ? tier.primaryReward.amount : 0),
        totalGems:
          prev.totalGems +
          (tier.bonusReward?.type === 'Gems' ? tier.bonusReward.amount : 0),
      };
    });

    showToast(`Level ${tier.code} (${tier.name}) rewards claimed!`);
  }, [pendingLevelUp, showToast]);

  const resetDemoProgress = useCallback(() => {
    const fresh = getDefaultState();
    setState(fresh);
    setViewMode('live');
    setActivityFilter('all');
    setPendingLevelUp(null);
    showToast('Demo progression reset to Level 05 (6,420 XP).');
  }, [showToast]);

  const retryLoad = useCallback(() => {
    setViewMode('loading');
    window.setTimeout(() => {
      setViewMode('live');
    }, 650);
  }, []);

  return {
    state,
    currentTier,
    nextTier,
    xpProgress,
    roadmapWithStatus,
    earningOpportunities,
    filteredActivities,
    viewMode,
    setViewMode,
    activityFilter,
    setActivityFilter,
    pendingLevelUp,
    setPendingLevelUp,
    selectedRoadmapLevel,
    setSelectedRoadmapLevel,
    toastMessage,
    showToast,
    completeEarningAction,
    recordGameResult,
    triggerNextLevelPreview,
    claimPendingLevelUp,
    resetDemoProgress,
    retryLoad,
  };
}
