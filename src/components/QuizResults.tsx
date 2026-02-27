"use client";

import type { Module } from "@/lib/ccna-data";
import { achievements } from "@/lib/ccna-data";

interface QuizResultsProps {
  module: Module;
  score: number;
  totalPoints: number;
  correctAnswers: number;
  totalQuestions: number;
  earnedAchievements: string[];
  onRetry: () => void;
  onBack: () => void;
  onNextModule?: () => void;
}

export default function QuizResults({
  module,
  score,
  totalPoints,
  correctAnswers,
  totalQuestions,
  earnedAchievements,
  onRetry,
  onBack,
  onNextModule,
}: QuizResultsProps) {
  const percentage = Math.round((correctAnswers / totalQuestions) * 100);

  const getGrade = () => {
    if (percentage >= 90) return { grade: "A+", label: "Excellent!", color: "text-green-400", emoji: "🏆" };
    if (percentage >= 80) return { grade: "A", label: "Très bien!", color: "text-green-400", emoji: "🌟" };
    if (percentage >= 70) return { grade: "B", label: "Bien!", color: "text-blue-400", emoji: "👍" };
    if (percentage >= 60) return { grade: "C", label: "Passable", color: "text-yellow-400", emoji: "📚" };
    return { grade: "D", label: "À revoir", color: "text-red-400", emoji: "💪" };
  };

  const { grade, label, color, emoji } = getGrade();
  const newAchievements = achievements.filter(a => earnedAchievements.includes(a.id));

  return (
    <div className="min-h-screen bg-gray-950 text-white p-4 flex items-center justify-center">
      <div className="max-w-2xl w-full">
        {/* Main result card */}
        <div className="bg-gray-900 rounded-3xl p-8 border border-gray-800 mb-6 text-center">
          <div className="text-6xl mb-4">{emoji}</div>
          <h2 className="text-3xl font-bold mb-2">{label}</h2>
          <p className="text-gray-400 mb-6">{module.title}</p>

          {/* Score circle */}
          <div className="relative w-40 h-40 mx-auto mb-6">
            <svg className="w-40 h-40 -rotate-90" viewBox="0 0 160 160">
              <circle cx="80" cy="80" r="70" fill="none" stroke="#1f2937" strokeWidth="12" />
              <circle
                cx="80" cy="80" r="70"
                fill="none"
                stroke={percentage >= 70 ? "#22c55e" : percentage >= 50 ? "#eab308" : "#ef4444"}
                strokeWidth="12"
                strokeDasharray={`${2 * Math.PI * 70}`}
                strokeDashoffset={`${2 * Math.PI * 70 * (1 - percentage / 100)}`}
                strokeLinecap="round"
                className="transition-all duration-1000"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={`text-4xl font-bold ${color}`}>{percentage}%</span>
              <span className={`text-2xl font-bold ${color}`}>{grade}</span>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-gray-800 rounded-xl p-4">
              <div className="text-2xl font-bold text-yellow-400">{score}</div>
              <div className="text-xs text-gray-400">Points gagnés</div>
            </div>
            <div className="bg-gray-800 rounded-xl p-4">
              <div className="text-2xl font-bold text-green-400">{correctAnswers}/{totalQuestions}</div>
              <div className="text-xs text-gray-400">Bonnes réponses</div>
            </div>
            <div className="bg-gray-800 rounded-xl p-4">
              <div className="text-2xl font-bold text-blue-400">{totalPoints}</div>
              <div className="text-xs text-gray-400">Points max</div>
            </div>
          </div>

          {/* Feedback message */}
          <div className={`rounded-xl p-4 mb-6 ${
            percentage >= 70 ? "bg-green-900/30 border border-green-700" : "bg-orange-900/30 border border-orange-700"
          }`}>
            <p className="text-sm leading-relaxed">
              {percentage >= 90 && "🎉 Parfait! Vous maîtrisez ce module. Vous êtes prêt pour l'examen CCNA1!"}
              {percentage >= 80 && percentage < 90 && "🌟 Excellent travail! Quelques révisions et vous serez parfait."}
              {percentage >= 70 && percentage < 80 && "👍 Bon résultat! Revoyez les questions manquées pour consolider vos connaissances."}
              {percentage >= 60 && percentage < 70 && "📚 Résultat passable. Relisez le cours et réessayez pour améliorer votre score."}
              {percentage < 60 && "💪 Continuez à pratiquer! Revoyez les points théoriques et réessayez. Vous pouvez le faire!"}
            </p>
          </div>

          {/* Achievements earned */}
          {newAchievements.length > 0 && (
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-gray-400 mb-3">🏅 Succès débloqués</h3>
              <div className="flex flex-wrap gap-2 justify-center">
                {newAchievements.map(a => (
                  <div key={a.id} className="bg-yellow-900/30 border border-yellow-700 rounded-xl px-3 py-2 flex items-center gap-2">
                    <span className="text-xl">{a.icon}</span>
                    <div className="text-left">
                      <div className="text-xs font-bold text-yellow-400">{a.title}</div>
                      <div className="text-xs text-gray-400">+{a.points} pts</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={onRetry}
              className="flex-1 py-3 bg-gray-700 hover:bg-gray-600 text-white font-semibold rounded-xl transition-colors"
            >
              🔄 Réessayer
            </button>
            <button
              onClick={onBack}
              className="flex-1 py-3 bg-gray-700 hover:bg-gray-600 text-white font-semibold rounded-xl transition-colors"
            >
              🏠 Modules
            </button>
            {onNextModule && (
              <button
                onClick={onNextModule}
                className="flex-1 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold rounded-xl transition-all"
              >
                Module suivant →
              </button>
            )}
          </div>
        </div>

        {/* CCNA Exam tip */}
        {percentage < 80 && (
          <div className="bg-blue-900/30 border border-blue-700 rounded-2xl p-5">
            <h3 className="font-bold text-blue-400 mb-2">💡 Conseil pour l&apos;examen CCNA1</h3>
            <p className="text-sm text-gray-300">
              L&apos;examen CCNA1 requiert un score minimum de 80% pour réussir. 
              Pratiquez régulièrement avec Packet Tracer et révisez les commandes IOS. 
              Concentrez-vous sur l&apos;adressage IP, le modèle OSI et la configuration des équipements Cisco.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
