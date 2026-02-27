"use client";

import { useState, useEffect, useCallback } from "react";
import type { Question, Module } from "@/lib/ccna-data";

interface QuizGameProps {
  module: Module;
  onComplete: (score: number, totalPoints: number, correct: number, total: number, achievements: string[]) => void;
  onBack: () => void;
}

interface QuizState {
  currentIndex: number;
  selectedAnswer: number | null;
  showExplanation: boolean;
  score: number;
  correctCount: number;
  answers: (number | null)[];
  timeLeft: number;
  timerActive: boolean;
  streak: number;
  earnedAchievements: string[];
  finished: boolean;
}

const QUESTION_TIME = 30;

export default function QuizGame({ module, onComplete, onBack }: QuizGameProps) {
  const questions = module.questions;
  const [state, setState] = useState<QuizState>({
    currentIndex: 0,
    selectedAnswer: null,
    showExplanation: false,
    score: 0,
    correctCount: 0,
    answers: new Array(questions.length).fill(null),
    timeLeft: QUESTION_TIME,
    timerActive: true,
    streak: 0,
    earnedAchievements: [],
    finished: false,
  });

  const [showAchievement, setShowAchievement] = useState<string | null>(null);

  const handleAnswer = useCallback((answerIndex: number) => {
    if (state.selectedAnswer !== null || state.showExplanation) return;

    const question = questions[state.currentIndex];
    const isCorrect = answerIndex === question.correct;
    const timeBonus = state.timeLeft > 20 ? 10 : state.timeLeft > 10 ? 5 : 0;
    const pointsEarned = isCorrect ? question.points + timeBonus : 0;
    const newStreak = isCorrect ? state.streak + 1 : 0;
    const newScore = state.score + pointsEarned;
    const newCorrect = state.correctCount + (isCorrect ? 1 : 0);

    const newAchievements = [...state.earnedAchievements];

    if (isCorrect && state.correctCount === 0) {
      newAchievements.push("first_correct");
      setShowAchievement("🌟 Premier Pas!");
      setTimeout(() => setShowAchievement(null), 2000);
    }
    if (isCorrect && state.timeLeft > 25) {
      if (!newAchievements.includes("speed_demon")) {
        newAchievements.push("speed_demon");
        setShowAchievement("⚡ Éclair!");
        setTimeout(() => setShowAchievement(null), 2000);
      }
    }
    if (newStreak >= 5 && !newAchievements.includes("streak_5")) {
      newAchievements.push("streak_5");
      setShowAchievement("🔥 En Feu! 5 bonnes réponses!");
      setTimeout(() => setShowAchievement(null), 2000);
    }

    const newAnswers = [...state.answers];
    newAnswers[state.currentIndex] = answerIndex;

    setState(prev => ({
      ...prev,
      selectedAnswer: answerIndex,
      showExplanation: true,
      score: newScore,
      correctCount: newCorrect,
      answers: newAnswers,
      timerActive: false,
      streak: newStreak,
      earnedAchievements: newAchievements,
    }));
  }, [state, questions]);

  useEffect(() => {
    if (!state.timerActive || state.showExplanation || state.finished) return;

    const timer = setInterval(() => {
      setState(prev => {
        if (prev.timeLeft <= 1) {
          clearInterval(timer);
          return {
            ...prev,
            timeLeft: 0,
            timerActive: false,
            showExplanation: true,
            selectedAnswer: -1,
          };
        }
        return { ...prev, timeLeft: prev.timeLeft - 1 };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [state.timerActive, state.showExplanation, state.finished, state.currentIndex]);

  const handleNext = useCallback(() => {
    if (state.currentIndex >= questions.length - 1) {
      const totalPoints = questions.reduce((sum, q) => sum + q.points, 0);
      const finalAchievements = [...state.earnedAchievements];
      if (state.correctCount === questions.length) {
        finalAchievements.push("perfect_module");
      }
      setState(prev => ({ ...prev, finished: true, earnedAchievements: finalAchievements }));
      onComplete(state.score, totalPoints, state.correctCount, questions.length, finalAchievements);
    } else {
      setState(prev => ({
        ...prev,
        currentIndex: prev.currentIndex + 1,
        selectedAnswer: null,
        showExplanation: false,
        timeLeft: QUESTION_TIME,
        timerActive: true,
      }));
    }
  }, [state, questions, onComplete]);

  const question = questions[state.currentIndex];
  const progress = ((state.currentIndex) / questions.length) * 100;
  const timerPercent = (state.timeLeft / QUESTION_TIME) * 100;

  const difficultyColor = {
    facile: "text-green-400 bg-green-400/10",
    moyen: "text-yellow-400 bg-yellow-400/10",
    difficile: "text-red-400 bg-red-400/10",
  }[question.difficulty];

  return (
    <div className="min-h-screen bg-gray-950 text-white p-4">
      {/* Achievement popup */}
      {showAchievement && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-yellow-500 text-black font-bold px-6 py-3 rounded-full text-lg shadow-2xl animate-bounce">
          {showAchievement}
        </div>
      )}

      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
          >
            ← Retour
          </button>
          <div className="text-center">
            <h2 className="text-lg font-bold text-white">{module.title}</h2>
            <p className="text-sm text-gray-400">
              Question {state.currentIndex + 1}/{questions.length}
            </p>
          </div>
          <div className="text-right">
            <div className="text-yellow-400 font-bold text-lg">⭐ {state.score}</div>
            <div className="text-sm text-gray-400">
              {state.streak > 1 && <span className="text-orange-400">🔥 ×{state.streak}</span>}
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="w-full bg-gray-800 rounded-full h-2 mb-6">
          <div
            className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Timer */}
        <div className="mb-4">
          <div className="flex justify-between text-sm mb-1">
            <span className="text-gray-400">Temps restant</span>
            <span className={state.timeLeft <= 10 ? "text-red-400 font-bold" : "text-gray-300"}>
              {state.timeLeft}s
            </span>
          </div>
          <div className="w-full bg-gray-800 rounded-full h-3">
            <div
              className={`h-3 rounded-full transition-all duration-1000 ${
                state.timeLeft > 20 ? "bg-green-500" :
                state.timeLeft > 10 ? "bg-yellow-500" : "bg-red-500"
              }`}
              style={{ width: `${timerPercent}%` }}
            />
          </div>
        </div>

        {/* Question card */}
        <div className="bg-gray-900 rounded-2xl p-6 mb-6 border border-gray-800">
          <div className="flex items-center gap-3 mb-4">
            <span className={`text-xs font-semibold px-3 py-1 rounded-full ${difficultyColor}`}>
              {question.difficulty.toUpperCase()}
            </span>
            <span className="text-xs text-gray-500">+{question.points} pts</span>
            {state.timeLeft > 20 && !state.showExplanation && (
              <span className="text-xs text-blue-400">⚡ Bonus vitesse disponible!</span>
            )}
          </div>
          <h3 className="text-xl font-semibold text-white leading-relaxed">
            {question.question}
          </h3>
        </div>

        {/* Answer options */}
        <div className="grid gap-3 mb-6">
          {question.options.map((option, index) => {
            let buttonClass = "w-full text-left p-4 rounded-xl border-2 transition-all duration-200 font-medium ";

            if (state.showExplanation) {
              if (index === question.correct) {
                buttonClass += "border-green-500 bg-green-500/20 text-green-300";
              } else if (index === state.selectedAnswer && state.selectedAnswer !== question.correct) {
                buttonClass += "border-red-500 bg-red-500/20 text-red-300";
              } else {
                buttonClass += "border-gray-700 bg-gray-800/50 text-gray-500";
              }
            } else {
              buttonClass += "border-gray-700 bg-gray-800 text-gray-200 hover:border-blue-500 hover:bg-blue-500/10 hover:text-white cursor-pointer";
            }

            return (
              <button
                key={index}
                onClick={() => handleAnswer(index)}
                disabled={state.showExplanation}
                className={buttonClass}
              >
                <span className="inline-flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center text-sm font-bold flex-shrink-0">
                    {String.fromCharCode(65 + index)}
                  </span>
                  {option}
                  {state.showExplanation && index === question.correct && (
                    <span className="ml-auto text-green-400">✓</span>
                  )}
                  {state.showExplanation && index === state.selectedAnswer && state.selectedAnswer !== question.correct && (
                    <span className="ml-auto text-red-400">✗</span>
                  )}
                </span>
              </button>
            );
          })}
        </div>

        {/* Explanation */}
        {state.showExplanation && (
          <div className={`rounded-xl p-5 mb-6 border ${
            state.selectedAnswer === question.correct
              ? "bg-green-900/30 border-green-700"
              : state.selectedAnswer === -1
              ? "bg-orange-900/30 border-orange-700"
              : "bg-red-900/30 border-red-700"
          }`}>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-2xl">
                {state.selectedAnswer === question.correct ? "🎉" : state.selectedAnswer === -1 ? "⏰" : "💡"}
              </span>
              <span className="font-bold text-lg">
                {state.selectedAnswer === question.correct
                  ? `Excellent! +${question.points + (state.timeLeft > 20 ? 10 : state.timeLeft > 10 ? 5 : 0)} points`
                  : state.selectedAnswer === -1
                  ? "Temps écoulé!"
                  : "Pas tout à fait..."}
              </span>
            </div>
            <p className="text-gray-300 leading-relaxed">{question.explanation}</p>
          </div>
        )}

        {/* Next button */}
        {state.showExplanation && (
          <button
            onClick={handleNext}
            className="w-full py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold rounded-xl text-lg transition-all duration-200 transform hover:scale-[1.02]"
          >
            {state.currentIndex >= questions.length - 1 ? "🏁 Voir les résultats" : "Question suivante →"}
          </button>
        )}
      </div>
    </div>
  );
}
