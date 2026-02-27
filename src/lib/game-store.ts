"use client";

import { useState, useCallback } from "react";

export interface ModuleProgress {
  moduleId: string;
  completed: boolean;
  score: number;
  totalPoints: number;
  correctAnswers: number;
  totalQuestions: number;
  bestScore: number;
  attempts: number;
}

export interface GameState {
  playerName: string;
  totalScore: number;
  level: number;
  streak: number;
  maxStreak: number;
  moduleProgress: Record<string, ModuleProgress>;
  unlockedAchievements: string[];
  commandsViewed: string[];
  gameStarted: boolean;
}

const defaultState: GameState = {
  playerName: "",
  totalScore: 0,
  level: 1,
  streak: 0,
  maxStreak: 0,
  moduleProgress: {},
  unlockedAchievements: [],
  commandsViewed: [],
  gameStarted: false,
};

const STORAGE_KEY = "ccna1_game_state";

function loadFromStorage(): GameState {
  if (typeof window === "undefined") return defaultState;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved) as GameState;
  } catch {
    // ignore
  }
  return defaultState;
}

export function useGameStore() {
  const [state, setState] = useState<GameState>(loadFromStorage);
  const loaded = true;

  const save = useCallback((newState: GameState) => {
    setState(newState);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newState));
    } catch {
      // ignore
    }
  }, []);

  const startGame = useCallback((name: string) => {
    save({ ...defaultState, playerName: name, gameStarted: true });
  }, [save]);

  const updateModuleProgress = useCallback((
    moduleId: string,
    score: number,
    totalPoints: number,
    correctAnswers: number,
    totalQuestions: number,
    newAchievements: string[] = []
  ) => {
    setState(prev => {
      const existing = prev.moduleProgress[moduleId];
      const newProgress: ModuleProgress = {
        moduleId,
        completed: true,
        score,
        totalPoints,
        correctAnswers,
        totalQuestions,
        bestScore: Math.max(score, existing?.bestScore ?? 0),
        attempts: (existing?.attempts ?? 0) + 1,
      };

      const newTotalScore = prev.totalScore + score;
      const newLevel = Math.floor(newTotalScore / 500) + 1;
      const allAchievements = [...new Set([...prev.unlockedAchievements, ...newAchievements])];

      const newState: GameState = {
        ...prev,
        totalScore: newTotalScore,
        level: newLevel,
        moduleProgress: { ...prev.moduleProgress, [moduleId]: newProgress },
        unlockedAchievements: allAchievements,
      };
      save(newState);
      return newState;
    });
  }, [save]);

  const updateStreak = useCallback((correct: boolean) => {
    setState(prev => {
      const newStreak = correct ? prev.streak + 1 : 0;
      const newMaxStreak = Math.max(newStreak, prev.maxStreak);
      const newState = { ...prev, streak: newStreak, maxStreak: newMaxStreak };
      save(newState);
      return newState;
    });
  }, [save]);

  const markCommandViewed = useCallback((command: string) => {
    setState(prev => {
      if (prev.commandsViewed.includes(command)) return prev;
      const newState = { ...prev, commandsViewed: [...prev.commandsViewed, command] };
      save(newState);
      return newState;
    });
  }, [save]);

  const unlockAchievement = useCallback((achievementId: string) => {
    setState(prev => {
      if (prev.unlockedAchievements.includes(achievementId)) return prev;
      const newState = {
        ...prev,
        unlockedAchievements: [...prev.unlockedAchievements, achievementId],
      };
      save(newState);
      return newState;
    });
  }, [save]);

  const resetGame = useCallback(() => {
    save(defaultState);
  }, [save]);

  return {
    state,
    loaded,
    startGame,
    updateModuleProgress,
    updateStreak,
    markCommandViewed,
    unlockAchievement,
    resetGame,
  };
}

export function getLevelTitle(level: number): string {
  if (level < 2) return "Débutant Réseau";
  if (level < 3) return "Technicien Junior";
  if (level < 4) return "Technicien Réseau";
  if (level < 5) return "Ingénieur Réseau";
  if (level < 6) return "Expert CCNA";
  return "Maître des Réseaux";
}

export function getXPForNextLevel(level: number): number {
  return level * 500;
}
