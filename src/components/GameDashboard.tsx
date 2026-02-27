"use client";

import { useState } from "react";
import { modules, achievements } from "@/lib/ccna-data";
import { useGameStore, getLevelTitle, getXPForNextLevel } from "@/lib/game-store";
import ModuleDetail from "./ModuleDetail";

type View = "dashboard" | "module" | "achievements" | "leaderboard";

export default function GameDashboard() {
  const { state, loaded, startGame, updateModuleProgress, markCommandViewed, unlockAchievement, resetGame } = useGameStore();
  const [view, setView] = useState<View>("dashboard");
  const [selectedModuleIndex, setSelectedModuleIndex] = useState(0);
  const [playerNameInput, setPlayerNameInput] = useState("");
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  if (!loaded) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-white text-xl animate-pulse">Chargement...</div>
      </div>
    );
  }

  // Welcome screen
  if (!state.gameStarted) {
    return (
      <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center p-4">
        <div className="max-w-lg w-full text-center">
          {/* Logo */}
          <div className="mb-8">
            <div className="text-8xl mb-4">🌐</div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              CCNA1 Quest
            </h1>
            <p className="text-gray-400 mt-2 text-lg">Apprenez les réseaux en jouant!</p>
          </div>

          {/* Features */}
          <div className="grid grid-cols-2 gap-3 mb-8">
            {[
              { icon: "🎯", text: "Quiz interactifs" },
              { icon: "💻", text: "Simulateur Packet Tracer" },
              { icon: "🏆", text: "Succès & récompenses" },
              { icon: "📊", text: "Suivi de progression" },
            ].map((f, i) => (
              <div key={i} className="bg-gray-900 rounded-xl p-3 border border-gray-800 flex items-center gap-2">
                <span className="text-2xl">{f.icon}</span>
                <span className="text-sm text-gray-300">{f.text}</span>
              </div>
            ))}
          </div>

          {/* Name input */}
          <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800 mb-6">
            <h2 className="text-lg font-bold mb-4">Comment vous appelez-vous?</h2>
            <input
              type="text"
              value={playerNameInput}
              onChange={e => setPlayerNameInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && playerNameInput.trim() && startGame(playerNameInput.trim())}
              placeholder="Votre prénom..."
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 text-center text-lg"
              autoFocus
            />
          </div>

          <button
            onClick={() => playerNameInput.trim() && startGame(playerNameInput.trim())}
            disabled={!playerNameInput.trim()}
            className="w-full py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl text-xl transition-all transform hover:scale-[1.02]"
          >
            🚀 Commencer l&apos;aventure!
          </button>

          <p className="text-xs text-gray-600 mt-4">
            Basé sur le curriculum CCNA1 de Cisco Networking Academy
          </p>
        </div>
      </div>
    );
  }

  // Module detail view
  if (view === "module") {
    const selectedModule = modules[selectedModuleIndex];
    return (
      <ModuleDetail
        module={selectedModule}
        moduleIndex={selectedModuleIndex}
        totalModules={modules.length}
        progress={state.moduleProgress[selectedModule.id]}
        onBack={() => setView("dashboard")}
        onComplete={(score, totalPoints, correct, total, achs) => {
          updateModuleProgress(selectedModule.id, score, totalPoints, correct, total, achs);
          // Check all modules achievement
          const completedCount = Object.values(state.moduleProgress).filter(p => p.completed).length;
          if (completedCount + 1 >= modules.length) {
            unlockAchievement("all_modules");
          }
        }}
        onNextModule={
          selectedModuleIndex < modules.length - 1
            ? () => {
                setSelectedModuleIndex(selectedModuleIndex + 1);
                setView("module");
              }
            : undefined
        }
        onCommandViewed={markCommandViewed}
      />
    );
  }

  // Achievements view
  if (view === "achievements") {
    return (
      <div className="min-h-screen bg-gray-950 text-white p-4">
        <div className="max-w-2xl mx-auto">
          <button
            onClick={() => setView("dashboard")}
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-6"
          >
            ← Retour
          </button>
          <h1 className="text-2xl font-bold mb-6">🏅 Succès</h1>
          <div className="space-y-3">
            {achievements.map(a => {
              const unlocked = state.unlockedAchievements.includes(a.id);
              return (
                <div
                  key={a.id}
                  className={`rounded-2xl p-5 border flex items-center gap-4 transition-all ${
                    unlocked
                      ? "bg-yellow-900/20 border-yellow-700"
                      : "bg-gray-900 border-gray-800 opacity-60"
                  }`}
                >
                  <span className={`text-4xl ${!unlocked && "grayscale"}`}>{a.icon}</span>
                  <div className="flex-1">
                    <h3 className={`font-bold ${unlocked ? "text-yellow-400" : "text-gray-400"}`}>
                      {a.title}
                    </h3>
                    <p className="text-sm text-gray-400">{a.description}</p>
                  </div>
                  <div className="text-right">
                    <div className={`font-bold ${unlocked ? "text-yellow-400" : "text-gray-600"}`}>
                      +{a.points}
                    </div>
                    <div className="text-xs text-gray-500">pts</div>
                  </div>
                  {unlocked && <span className="text-green-400 text-xl">✓</span>}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // Dashboard
  const completedModules = Object.values(state.moduleProgress).filter(p => p.completed).length;
  const xpForNext = getXPForNextLevel(state.level);
  const xpProgress = (state.totalScore % 500) / 5;
  const levelTitle = getLevelTitle(state.level);

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Top bar */}
      <div className="bg-gray-900 border-b border-gray-800 px-4 py-3">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🌐</span>
            <div>
              <h1 className="font-bold text-white text-sm">CCNA1 Quest</h1>
              <p className="text-xs text-gray-400">Bonjour, {state.playerName}!</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Level */}
            <div className="text-center hidden sm:block">
              <div className="text-xs text-gray-400">Niveau</div>
              <div className="font-bold text-blue-400">{state.level}</div>
            </div>

            {/* Score */}
            <div className="text-center">
              <div className="text-xs text-gray-400">Score</div>
              <div className="font-bold text-yellow-400">⭐ {state.totalScore}</div>
            </div>

            {/* Streak */}
            {state.streak > 1 && (
              <div className="text-center">
                <div className="text-xs text-gray-400">Série</div>
                <div className="font-bold text-orange-400">🔥 {state.streak}</div>
              </div>
            )}

            <button
              onClick={() => setView("achievements")}
              className="text-gray-400 hover:text-yellow-400 transition-colors"
              title="Succès"
            >
              🏅
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto p-4">
        {/* Player card */}
        <div className="bg-gradient-to-r from-blue-900 to-purple-900 rounded-2xl p-6 mb-6 border border-blue-800">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-bold">{state.playerName}</h2>
              <p className="text-blue-300 text-sm">{levelTitle}</p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-yellow-400">Niv. {state.level}</div>
              <div className="text-xs text-gray-400">{state.totalScore} / {xpForNext} XP</div>
            </div>
          </div>

          {/* XP bar */}
          <div className="w-full bg-blue-950 rounded-full h-3 mb-4">
            <div
              className="bg-gradient-to-r from-blue-400 to-purple-400 h-3 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(xpProgress, 100)}%` }}
            />
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-4 gap-3">
            <div className="bg-white/10 rounded-xl p-3 text-center">
              <div className="text-xl font-bold">{completedModules}</div>
              <div className="text-xs text-blue-300">Modules</div>
            </div>
            <div className="bg-white/10 rounded-xl p-3 text-center">
              <div className="text-xl font-bold">{state.unlockedAchievements.length}</div>
              <div className="text-xs text-blue-300">Succès</div>
            </div>
            <div className="bg-white/10 rounded-xl p-3 text-center">
              <div className="text-xl font-bold">{state.maxStreak}</div>
              <div className="text-xs text-blue-300">Max série</div>
            </div>
            <div className="bg-white/10 rounded-xl p-3 text-center">
              <div className="text-xl font-bold">{state.commandsViewed.length}</div>
              <div className="text-xs text-blue-300">Commandes</div>
            </div>
          </div>
        </div>

        {/* Progress overview */}
        <div className="bg-gray-900 rounded-2xl p-4 mb-6 border border-gray-800">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-white">Progression globale</h3>
            <span className="text-sm text-gray-400">{completedModules}/{modules.length} modules</span>
          </div>
          <div className="w-full bg-gray-800 rounded-full h-4">
            <div
              className="bg-gradient-to-r from-green-500 to-blue-500 h-4 rounded-full transition-all duration-500 flex items-center justify-end pr-2"
              style={{ width: `${(completedModules / modules.length) * 100}%` }}
            >
              {completedModules > 0 && (
                <span className="text-xs font-bold text-white">
                  {Math.round((completedModules / modules.length) * 100)}%
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Modules grid */}
        <h2 className="text-xl font-bold mb-4">📚 Modules CCNA1</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          {modules.map((module, index) => {
            const progress = state.moduleProgress[module.id];
            const isCompleted = progress?.completed;
            const isLocked = index > 0 && !state.moduleProgress[modules[index - 1].id]?.completed;
            const bestPercent = progress
              ? Math.round((progress.correctAnswers / progress.totalQuestions) * 100)
              : 0;

            return (
              <button
                key={module.id}
                onClick={() => {
                  if (!isLocked) {
                    setSelectedModuleIndex(index);
                    setView("module");
                  }
                }}
                disabled={isLocked}
                className={`relative text-left rounded-2xl p-5 border transition-all duration-200 ${
                  isLocked
                    ? "bg-gray-900 border-gray-800 opacity-50 cursor-not-allowed"
                    : isCompleted
                    ? "bg-gray-900 border-green-800 hover:border-green-600 hover:scale-[1.02]"
                    : "bg-gray-900 border-gray-700 hover:border-blue-600 hover:scale-[1.02]"
                }`}
              >
                {/* Lock overlay */}
                {isLocked && (
                  <div className="absolute top-3 right-3 text-gray-600 text-xl">🔒</div>
                )}

                {/* Completed badge */}
                {isCompleted && (
                  <div className="absolute top-3 right-3">
                    <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                      bestPercent >= 80 ? "bg-green-900 text-green-400" : "bg-yellow-900 text-yellow-400"
                    }`}>
                      {bestPercent}%
                    </span>
                  </div>
                )}

                <div className="flex items-center gap-3 mb-3">
                  <span className="text-3xl">{module.icon}</span>
                  <div>
                    <div className="text-xs text-gray-500">Module {index + 1}</div>
                    <h3 className="font-bold text-white text-sm leading-tight">{module.title}</h3>
                  </div>
                </div>

                <p className="text-xs text-gray-400 mb-3 leading-relaxed">{module.description}</p>

                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>{module.questions.length} questions</span>
                  <span>{module.packetTracerCommands.length} commandes PT</span>
                </div>

                {/* Progress bar for completed */}
                {isCompleted && (
                  <div className="mt-3 w-full bg-gray-800 rounded-full h-1.5">
                    <div
                      className={`h-1.5 rounded-full ${bestPercent >= 80 ? "bg-green-500" : "bg-yellow-500"}`}
                      style={{ width: `${bestPercent}%` }}
                    />
                  </div>
                )}

                {/* Start indicator */}
                {!isLocked && !isCompleted && (
                  <div className="mt-3 text-xs text-blue-400 font-semibold">
                    → Commencer
                  </div>
                )}
                {isCompleted && (
                  <div className="mt-3 text-xs text-green-400 font-semibold">
                    ✓ Complété · {progress.attempts} tentative{progress.attempts > 1 ? "s" : ""}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Quick reference - all commands */}
        <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800 mb-6">
          <h3 className="font-bold text-white mb-4">💻 Commandes Packet Tracer Essentielles</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {[
              { cmd: "enable", desc: "Mode privilégié" },
              { cmd: "configure terminal", desc: "Mode config globale" },
              { cmd: "show ip interface brief", desc: "État des interfaces" },
              { cmd: "show ip route", desc: "Table de routage" },
              { cmd: "show running-config", desc: "Config active" },
              { cmd: "copy run start", desc: "Sauvegarder config" },
              { cmd: "ip address X.X.X.X M.M.M.M", desc: "Configurer IP" },
              { cmd: "no shutdown", desc: "Activer interface" },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-2 bg-gray-800 rounded-lg px-3 py-2">
                <code className="text-green-400 font-mono text-xs flex-1">{item.cmd}</code>
                <span className="text-gray-500 text-xs">{item.desc}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Reset button */}
        <div className="text-center">
          {showResetConfirm ? (
            <div className="bg-red-900/30 border border-red-700 rounded-xl p-4 inline-flex flex-col items-center gap-3">
              <p className="text-sm text-red-300">Êtes-vous sûr? Toute progression sera perdue!</p>
              <div className="flex gap-3">
                <button
                  onClick={() => { resetGame(); setShowResetConfirm(false); }}
                  className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white text-sm font-semibold rounded-lg"
                >
                  Oui, recommencer
                </button>
                <button
                  onClick={() => setShowResetConfirm(false)}
                  className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white text-sm font-semibold rounded-lg"
                >
                  Annuler
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setShowResetConfirm(true)}
              className="text-xs text-gray-600 hover:text-gray-400 transition-colors"
            >
              Réinitialiser la progression
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
