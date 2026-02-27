"use client";

import { useState } from "react";
import type { Module } from "@/lib/ccna-data";
import type { ModuleProgress } from "@/lib/game-store";
import QuizGame from "./QuizGame";
import QuizResults from "./QuizResults";
import TerminalSimulator from "./TerminalSimulator";

interface ModuleDetailProps {
  module: Module;
  moduleIndex: number;
  totalModules: number;
  progress?: ModuleProgress;
  onBack: () => void;
  onComplete: (score: number, totalPoints: number, correct: number, total: number, achievements: string[]) => void;
  onNextModule?: () => void;
  onCommandViewed?: (command: string) => void;
}

type View = "overview" | "theory" | "quiz" | "results" | "terminal";

interface QuizResultData {
  score: number;
  totalPoints: number;
  correctAnswers: number;
  totalQuestions: number;
  earnedAchievements: string[];
}

export default function ModuleDetail({
  module,
  moduleIndex,
  totalModules,
  progress,
  onBack,
  onComplete,
  onNextModule,
  onCommandViewed,
}: ModuleDetailProps) {
  const [view, setView] = useState<View>("overview");
  const [quizResult, setQuizResult] = useState<QuizResultData | null>(null);

  const handleQuizComplete = (score: number, totalPoints: number, correct: number, total: number, achievements: string[]) => {
    setQuizResult({ score, totalPoints, correctAnswers: correct, totalQuestions: total, earnedAchievements: achievements });
    setView("results");
    onComplete(score, totalPoints, correct, total, achievements);
  };

  if (view === "quiz") {
    return (
      <QuizGame
        module={module}
        onComplete={handleQuizComplete}
        onBack={() => setView("overview")}
      />
    );
  }

  if (view === "results" && quizResult) {
    return (
      <QuizResults
        module={module}
        score={quizResult.score}
        totalPoints={quizResult.totalPoints}
        correctAnswers={quizResult.correctAnswers}
        totalQuestions={quizResult.totalQuestions}
        earnedAchievements={quizResult.earnedAchievements}
        onRetry={() => setView("quiz")}
        onBack={onBack}
        onNextModule={onNextModule}
      />
    );
  }

  const completionPercent = progress
    ? Math.round((progress.correctAnswers / progress.totalQuestions) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Header */}
      <div className={`bg-gradient-to-r ${module.color} p-6`}>
        <div className="max-w-4xl mx-auto">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-white/70 hover:text-white transition-colors mb-4"
          >
            ← Retour aux modules
          </button>
          <div className="flex items-center gap-4">
            <span className="text-5xl">{module.icon}</span>
            <div>
              <p className="text-white/60 text-sm">Module {moduleIndex + 1}/{totalModules}</p>
              <h1 className="text-2xl font-bold text-white">{module.title}</h1>
              <p className="text-white/80 text-sm mt-1">{module.description}</p>
            </div>
          </div>

          {progress && (
            <div className="mt-4 bg-white/10 rounded-xl p-3">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-white/70">Meilleur score</span>
                <span className="text-white font-bold">{completionPercent}% ({progress.bestScore} pts)</span>
              </div>
              <div className="w-full bg-white/20 rounded-full h-2">
                <div
                  className="bg-white h-2 rounded-full transition-all"
                  style={{ width: `${completionPercent}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Navigation tabs */}
      <div className="border-b border-gray-800 bg-gray-900">
        <div className="max-w-4xl mx-auto flex">
          {[
            { id: "overview", label: "📋 Aperçu" },
            { id: "theory", label: "📖 Théorie" },
            { id: "terminal", label: "💻 Packet Tracer" },
            { id: "quiz", label: "🎯 Quiz" },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setView(tab.id as View)}
              className={`px-4 py-3 text-sm font-semibold transition-colors border-b-2 ${
                view === tab.id
                  ? "border-blue-500 text-blue-400"
                  : "border-transparent text-gray-400 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-6">
        {/* Overview */}
        {view === "overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-gray-900 rounded-2xl p-5 border border-gray-800 text-center">
                <div className="text-3xl mb-2">❓</div>
                <div className="text-2xl font-bold text-white">{module.questions.length}</div>
                <div className="text-sm text-gray-400">Questions</div>
              </div>
              <div className="bg-gray-900 rounded-2xl p-5 border border-gray-800 text-center">
                <div className="text-3xl mb-2">💻</div>
                <div className="text-2xl font-bold text-white">{module.packetTracerCommands.length}</div>
                <div className="text-sm text-gray-400">Commandes PT</div>
              </div>
              <div className="bg-gray-900 rounded-2xl p-5 border border-gray-800 text-center">
                <div className="text-3xl mb-2">📚</div>
                <div className="text-2xl font-bold text-white">{module.theoryPoints.length}</div>
                <div className="text-sm text-gray-400">Points clés</div>
              </div>
            </div>

            {/* Quick theory preview */}
            <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
              <h3 className="text-lg font-bold mb-4 text-white">📌 Points clés à retenir</h3>
              <ul className="space-y-2">
                {module.theoryPoints.slice(0, 4).map((point, i) => (
                  <li key={i} className="flex items-start gap-3 text-gray-300">
                    <span className="text-blue-400 mt-0.5 flex-shrink-0">▸</span>
                    {point}
                  </li>
                ))}
                {module.theoryPoints.length > 4 && (
                  <li className="text-blue-400 text-sm cursor-pointer hover:text-blue-300" onClick={() => setView("theory")}>
                    + {module.theoryPoints.length - 4} autres points → Voir tout
                  </li>
                )}
              </ul>
            </div>

            {/* Difficulty breakdown */}
            <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
              <h3 className="text-lg font-bold mb-4 text-white">📊 Répartition des questions</h3>
              <div className="space-y-3">
                {[
                  { level: "facile", label: "Facile", color: "bg-green-500", textColor: "text-green-400" },
                  { level: "moyen", label: "Moyen", color: "bg-yellow-500", textColor: "text-yellow-400" },
                  { level: "difficile", label: "Difficile", color: "bg-red-500", textColor: "text-red-400" },
                ].map(({ level, label, color, textColor }) => {
                  const count = module.questions.filter(q => q.difficulty === level).length;
                  const pct = Math.round((count / module.questions.length) * 100);
                  return (
                    <div key={level} className="flex items-center gap-3">
                      <span className={`text-sm w-16 ${textColor}`}>{label}</span>
                      <div className="flex-1 bg-gray-800 rounded-full h-3">
                        <div className={`${color} h-3 rounded-full`} style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-sm text-gray-400 w-8">{count}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Start buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => setView("theory")}
                className="flex-1 py-4 bg-gray-800 hover:bg-gray-700 text-white font-semibold rounded-xl transition-colors border border-gray-700"
              >
                📖 Étudier la théorie d&apos;abord
              </button>
              <button
                onClick={() => setView("quiz")}
                className={`flex-1 py-4 bg-gradient-to-r ${module.color} text-white font-bold rounded-xl transition-all transform hover:scale-[1.02]`}
              >
                🎯 Commencer le Quiz!
              </button>
            </div>
          </div>
        )}

        {/* Theory */}
        {view === "theory" && (
          <div className="space-y-6">
            <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
              <h2 className="text-xl font-bold mb-6 text-white flex items-center gap-2">
                📖 Cours: {module.title}
              </h2>
              <div className="space-y-3">
                {module.theoryPoints.map((point, i) => (
                  <div key={i} className="flex items-start gap-4 p-4 bg-gray-800 rounded-xl">
                    <span className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-sm font-bold flex-shrink-0">
                      {i + 1}
                    </span>
                    <p className="text-gray-200 leading-relaxed">{point}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-blue-900/30 border border-blue-700 rounded-2xl p-5">
              <h3 className="font-bold text-blue-400 mb-2">💡 Astuce pour l&apos;examen</h3>
              <p className="text-sm text-gray-300">
                Mémorisez bien ces points clés. L&apos;examen CCNA1 teste votre compréhension théorique 
                ET pratique. Après avoir étudié la théorie, pratiquez avec le simulateur Packet Tracer!
              </p>
            </div>

            <button
              onClick={() => setView("quiz")}
              className={`w-full py-4 bg-gradient-to-r ${module.color} text-white font-bold rounded-xl text-lg transition-all transform hover:scale-[1.02]`}
            >
              🎯 Je suis prêt! Commencer le Quiz
            </button>
          </div>
        )}

        {/* Terminal */}
        {view === "terminal" && (
          <div className="space-y-4">
            <div className="bg-gray-900 rounded-2xl p-4 border border-gray-800">
              <h2 className="text-lg font-bold text-white mb-1">💻 Simulateur Packet Tracer</h2>
              <p className="text-sm text-gray-400">
                Pratiquez les commandes Cisco IOS dans ce simulateur interactif. 
                Tapez les commandes et observez les résultats!
              </p>
            </div>
            <TerminalSimulator
              commands={module.packetTracerCommands}
              onCommandViewed={onCommandViewed}
            />
            <button
              onClick={() => setView("quiz")}
              className={`w-full py-4 bg-gradient-to-r ${module.color} text-white font-bold rounded-xl text-lg transition-all transform hover:scale-[1.02]`}
            >
              🎯 Tester mes connaissances - Quiz!
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
