import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Toaster } from "@/components/ui/sonner";
import { Switch } from "@/components/ui/switch";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import Game, { type BikeId, type CharacterId } from "./Game";
import type { ScoreEntry } from "./backend.d";
import { useSaveScore, useTopScores } from "./hooks/useQueries";

const queryClient = new QueryClient();

type Screen =
  | "menu"
  | "character"
  | "bike"
  | "game"
  | "leaderboard"
  | "settings"
  | "gameover"
  | "pause";

// ─── Data ──────────────────────────────────────────────────────────────────────

const CHARACTERS: {
  id: CharacterId;
  name: string;
  emoji: string;
  desc: string;
  color: string;
}[] = [
  {
    id: "rahul",
    name: "Rahul",
    emoji: "🧑",
    desc: "Default Rider",
    color: "#f4a261",
  },
  {
    id: "vikram",
    name: "Vikram",
    emoji: "👮",
    desc: "Police Officer",
    color: "#2b2d42",
  },
  {
    id: "raju",
    name: "Raju",
    emoji: "🧔",
    desc: "Desi Dude",
    color: "#e9c46a",
  },
  {
    id: "priya",
    name: "Priya",
    emoji: "👩",
    desc: "Girl Rider",
    color: "#e76f51",
  },
  {
    id: "baba",
    name: "Baba",
    emoji: "🧘",
    desc: "Sadhu Style",
    color: "#f2cc8f",
  },
  {
    id: "rocky",
    name: "Rocky",
    emoji: "😤",
    desc: "Gunda Style",
    color: "#6d6875",
  },
];

const BIKES: {
  id: BikeId;
  name: string;
  emoji: string;
  desc: string;
  speed: number;
  handling: number;
}[] = [
  {
    id: "bullet",
    name: "Bullet",
    emoji: "🏍️",
    desc: "Royal Enfield",
    speed: 4,
    handling: 3,
  },
  {
    id: "scooter",
    name: "Scooter",
    emoji: "🛵",
    desc: "Activa Style",
    speed: 2,
    handling: 5,
  },
  {
    id: "sports",
    name: "Sports Bike",
    emoji: "🏎️",
    desc: "Speed Machine",
    speed: 5,
    handling: 4,
  },
  {
    id: "truck",
    name: "Truck",
    emoji: "🚛",
    desc: "Heavy Truck",
    speed: 1,
    handling: 1,
  },
  {
    id: "auto",
    name: "Auto",
    emoji: "🛺",
    desc: "Auto Rickshaw",
    speed: 2,
    handling: 4,
  },
  {
    id: "cycle",
    name: "Cycle",
    emoji: "🚲",
    desc: "Bicycle",
    speed: 1,
    handling: 5,
  },
];

// ─── OM Symbol ────────────────────────────────────────────────────────────────

function OmSymbol({
  size = 80,
  className = "",
}: { size?: number; className?: string }) {
  return (
    <div
      className={`om-glow font-display select-none ${className}`}
      style={{
        fontSize: size,
        color: "oklch(0.82 0.18 80)",
        lineHeight: 1,
      }}
    >
      ॐ
    </div>
  );
}

// ─── Stars Rating ─────────────────────────────────────────────────────────────

function Stars({ value, max = 5 }: { value: number; max?: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: max }, (_, i) => (
        <div
          // biome-ignore lint/suspicious/noArrayIndexKey: stars have no better key
          key={i}
          className={`w-2.5 h-2.5 rounded-sm ${i < value ? "bg-saffron" : "bg-white/10"}`}
        />
      ))}
    </div>
  );
}

// ─── Tricolor border ──────────────────────────────────────────────────────────

function TricolorHeader({ title }: { title: string }) {
  return (
    <div className="text-center mb-6">
      <div className="tricolor-stripe mb-4" />
      <h2 className="text-3xl font-display text-saffron tracking-wide">
        {title}
      </h2>
      <div className="tricolor-stripe mt-4" />
    </div>
  );
}

// ─── Main Menu ────────────────────────────────────────────────────────────────

function MainMenu({ onNavigate }: { onNavigate: (s: Screen) => void }) {
  return (
    <div className="min-h-screen indian-bg flex flex-col items-center justify-center gap-8 p-6 relative overflow-hidden">
      {/* Background pattern */}
      <div
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage:
            "repeating-linear-gradient(45deg, oklch(0.75 0.20 55) 0, oklch(0.75 0.20 55) 1px, transparent 0, transparent 50%)",
          backgroundSize: "20px 20px",
        }}
      />

      <div className="relative z-10 flex flex-col items-center gap-8 animate-fade-in w-full max-w-sm">
        {/* OM Symbol */}
        <div className="flex flex-col items-center gap-1">
          <OmSymbol size={100} />
          <div className="tricolor-stripe w-32" />
        </div>

        {/* Title */}
        <div className="text-center">
          <h1 className="text-5xl font-display text-white tracking-wider leading-none">
            BIKE
          </h1>
          <h1 className="text-5xl font-display text-saffron tracking-wider leading-none">
            RIDER
          </h1>
          <p className="text-india-green text-sm mt-2 font-mono tracking-widest">
            INDIAN HIGHWAY CHAOS
          </p>
        </div>

        {/* Menu buttons */}
        <div className="flex flex-col gap-3 w-full">
          <button
            type="button"
            data-ocid="menu.play_button"
            className="btn-saffron w-full py-4 rounded-xl text-xl font-display tracking-widest shadow-lg"
            onClick={() => onNavigate("game")}
          >
            🎮 PLAY NOW
          </button>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              data-ocid="menu.character_button"
              className="card-indian py-3 px-4 rounded-xl text-sm font-bold text-white/90 flex items-center gap-2 hover:border-saffron/50 transition-all"
              onClick={() => onNavigate("character")}
            >
              👤 Character
            </button>
            <button
              type="button"
              data-ocid="menu.bike_button"
              className="card-indian py-3 px-4 rounded-xl text-sm font-bold text-white/90 flex items-center gap-2 hover:border-saffron/50 transition-all"
              onClick={() => onNavigate("bike")}
            >
              🏍️ Vehicle
            </button>
            <button
              type="button"
              data-ocid="menu.leaderboard_button"
              className="card-indian py-3 px-4 rounded-xl text-sm font-bold text-white/90 flex items-center gap-2 hover:border-saffron/50 transition-all"
              onClick={() => onNavigate("leaderboard")}
            >
              🏆 Scores
            </button>
            <button
              type="button"
              data-ocid="menu.settings_button"
              className="card-indian py-3 px-4 rounded-xl text-sm font-bold text-white/90 flex items-center gap-2 hover:border-saffron/50 transition-all"
              onClick={() => onNavigate("settings")}
            >
              ⚙️ Settings
            </button>
          </div>
        </div>

        {/* Footer */}
        <p className="text-white/20 text-xs text-center mt-2">
          © {new Date().getFullYear()}. Built with ❤️ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            className="underline hover:text-white/40 transition-colors"
            target="_blank"
            rel="noopener noreferrer"
          >
            caffeine.ai
          </a>
        </p>
      </div>
    </div>
  );
}

// ─── Character Selection ──────────────────────────────────────────────────────

function CharacterSelect({
  selected,
  onSelect,
  onBack,
}: {
  selected: CharacterId;
  onSelect: (c: CharacterId) => void;
  onBack: () => void;
}) {
  return (
    <div className="min-h-screen indian-bg flex flex-col p-4 overflow-auto">
      <div className="max-w-lg mx-auto w-full animate-slide-up">
        <div className="flex items-center gap-3 mb-4">
          <button
            type="button"
            data-ocid="character.back_button"
            className="card-indian p-2 rounded-lg text-white/70 hover:text-white transition-colors"
            onClick={onBack}
          >
            ← Back
          </button>
        </div>

        <TricolorHeader title="SELECT CHARACTER" />

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {CHARACTERS.map((c, idx) => (
            <button
              type="button"
              key={c.id}
              data-ocid={`character.select.item.${idx + 1}` as string}
              className={`card-indian rounded-xl p-4 flex flex-col items-center gap-2 transition-all active:scale-95 ${
                selected === c.id ? "card-selected" : ""
              }`}
              onClick={() => onSelect(c.id)}
            >
              <div
                className="w-14 h-14 rounded-full flex items-center justify-center text-3xl border-2"
                style={{
                  backgroundColor: `${c.color}33`,
                  borderColor: selected === c.id ? c.color : "#ffffff22",
                }}
              >
                {c.emoji}
              </div>
              <span className="text-sm font-bold text-white">{c.name}</span>
              <span className="text-xs text-white/50">{c.desc}</span>
              {selected === c.id && (
                <span className="text-xs text-saffron font-bold">
                  ✓ SELECTED
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="mt-6">
          <button
            type="button"
            className="btn-saffron w-full py-3 rounded-xl font-display text-lg tracking-wide"
            onClick={onBack}
          >
            CONFIRM SELECTION
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Bike Selection ────────────────────────────────────────────────────────────

function BikeSelect({
  selected,
  onSelect,
  onBack,
}: {
  selected: BikeId;
  onSelect: (b: BikeId) => void;
  onBack: () => void;
}) {
  return (
    <div className="min-h-screen indian-bg flex flex-col p-4 overflow-auto">
      <div className="max-w-lg mx-auto w-full animate-slide-up">
        <div className="flex items-center gap-3 mb-4">
          <button
            type="button"
            data-ocid="bike.back_button"
            className="card-indian p-2 rounded-lg text-white/70 hover:text-white transition-colors"
            onClick={onBack}
          >
            ← Back
          </button>
        </div>

        <TricolorHeader title="SELECT VEHICLE" />

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {BIKES.map((b, idx) => (
            <button
              type="button"
              key={b.id}
              data-ocid={`bike.select.item.${idx + 1}` as string}
              className={`card-indian rounded-xl p-4 flex flex-col items-center gap-2 transition-all active:scale-95 ${
                selected === b.id ? "card-selected" : ""
              }`}
              onClick={() => onSelect(b.id)}
            >
              <div className="text-4xl">{b.emoji}</div>
              <span className="text-sm font-bold text-white">{b.name}</span>
              <span className="text-xs text-white/50 text-center">
                {b.desc}
              </span>
              <div className="w-full flex flex-col gap-1 mt-1">
                <div className="flex items-center justify-between text-xs text-white/60">
                  <span>Speed</span>
                  <Stars value={b.speed} />
                </div>
                <div className="flex items-center justify-between text-xs text-white/60">
                  <span>Handle</span>
                  <Stars value={b.handling} />
                </div>
              </div>
              {selected === b.id && (
                <span className="text-xs text-saffron font-bold">
                  ✓ SELECTED
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="mt-6">
          <button
            type="button"
            className="btn-saffron w-full py-3 rounded-xl font-display text-lg tracking-wide"
            onClick={onBack}
          >
            CONFIRM SELECTION
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Pause Menu ────────────────────────────────────────────────────────────────

function PauseMenu({
  onResume,
  onRestart,
  onMenu,
}: {
  onResume: () => void;
  onRestart: () => void;
  onMenu: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: "oklch(0 0 0 / 0.8)", backdropFilter: "blur(8px)" }}
    >
      <div className="card-indian rounded-2xl p-8 flex flex-col items-center gap-6 w-full max-w-xs animate-bounce-in">
        <OmSymbol size={64} />
        <h2 className="text-3xl font-display text-white tracking-wider">
          PAUSED
        </h2>
        <div className="tricolor-stripe w-32" />
        <div className="flex flex-col gap-3 w-full">
          <button
            type="button"
            data-ocid="pause.resume_button"
            className="btn-saffron w-full py-3 rounded-xl font-display text-xl tracking-wide"
            onClick={onResume}
          >
            ▶ RESUME
          </button>
          <button
            type="button"
            data-ocid="pause.restart_button"
            className="btn-green w-full py-3 rounded-xl font-display text-xl tracking-wide"
            onClick={onRestart}
          >
            🔄 RESTART
          </button>
          <button
            type="button"
            data-ocid="pause.menu_button"
            className="card-indian w-full py-3 rounded-xl font-display text-xl tracking-wide text-white/70 hover:text-white transition-colors"
            onClick={onMenu}
          >
            🏠 MAIN MENU
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Game Over ────────────────────────────────────────────────────────────────

function GameOverScreen({
  score,
  distance,
  coins,
  characterId,
  bikeId,
  onRestart,
  onMenu,
}: {
  score: number;
  distance: number;
  coins: number;
  characterId: CharacterId;
  bikeId: BikeId;
  onRestart: () => void;
  onMenu: () => void;
}) {
  const [playerName, setPlayerName] = useState("");
  const [saved, setSaved] = useState(false);
  const { mutate: saveScore, isPending } = useSaveScore();

  const handleSave = () => {
    if (!playerName.trim()) {
      toast.error("Please enter your name!");
      return;
    }
    saveScore(
      {
        playerName: playerName.trim(),
        score,
        distance,
        coins,
        characterId,
        bikeId,
      },
      {
        onSuccess: () => {
          setSaved(true);
          toast.success("Score saved! 🏆");
        },
        onError: () => toast.error("Failed to save score"),
      },
    );
  };

  const charInfo = CHARACTERS.find((c) => c.id === characterId);
  const bikeInfo = BIKES.find((b) => b.id === bikeId);

  return (
    <div
      data-ocid="gameover.dialog"
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{
        background: "oklch(0.07 0.02 20 / 0.95)",
        backdropFilter: "blur(8px)",
      }}
    >
      <div className="card-indian rounded-2xl p-6 flex flex-col items-center gap-5 w-full max-w-sm animate-bounce-in mx-4">
        <div className="text-5xl">💥</div>
        <h2 className="text-4xl font-display text-crimson tracking-wider">
          GAME OVER
        </h2>
        <div className="tricolor-stripe w-full" />

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 w-full">
          <div
            className="flex flex-col items-center p-3 rounded-xl"
            style={{ background: "oklch(0.75 0.20 55 / 0.1)" }}
          >
            <span className="text-2xl font-display text-saffron">
              {Math.floor(score).toLocaleString()}
            </span>
            <span className="text-xs text-white/50 mt-1">SCORE</span>
          </div>
          <div
            className="flex flex-col items-center p-3 rounded-xl"
            style={{ background: "oklch(0.58 0.20 150 / 0.1)" }}
          >
            <span className="text-2xl font-display text-india-green">
              {Math.floor(distance)}m
            </span>
            <span className="text-xs text-white/50 mt-1">DISTANCE</span>
          </div>
          <div
            className="flex flex-col items-center p-3 rounded-xl"
            style={{ background: "oklch(0.82 0.18 80 / 0.1)" }}
          >
            <span className="text-2xl font-display text-gold">{coins}</span>
            <span className="text-xs text-white/50 mt-1">COINS</span>
          </div>
        </div>

        {/* Character & Bike */}
        <div className="flex items-center gap-4 text-sm text-white/60">
          <span>
            {charInfo?.emoji} {charInfo?.name}
          </span>
          <span>•</span>
          <span>
            {bikeInfo?.emoji} {bikeInfo?.name}
          </span>
        </div>

        {/* Save score */}
        {!saved ? (
          <div className="flex flex-col gap-2 w-full">
            <Label className="text-white/70 text-sm">
              Enter your name to save score:
            </Label>
            <div className="flex gap-2">
              <Input
                data-ocid="gameover.name_input"
                placeholder="Your name..."
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSave()}
                maxLength={20}
                className="flex-1 bg-white/5 border-white/20 text-white placeholder:text-white/30"
              />
              <Button
                data-ocid="gameover.save_button"
                className="btn-saffron px-4 rounded-lg font-bold"
                onClick={handleSave}
                disabled={isPending}
              >
                {isPending ? "..." : "💾"}
              </Button>
            </div>
          </div>
        ) : (
          <div className="text-india-green font-bold text-sm">
            ✓ Score saved to leaderboard!
          </div>
        )}

        <div className="flex gap-3 w-full">
          <button
            type="button"
            data-ocid="gameover.restart_button"
            className="btn-saffron flex-1 py-3 rounded-xl font-display text-lg tracking-wide"
            onClick={onRestart}
          >
            🔄 PLAY AGAIN
          </button>
          <button
            type="button"
            className="card-indian flex-1 py-3 rounded-xl font-display text-lg tracking-wide text-white/70 hover:text-white transition-colors"
            onClick={onMenu}
          >
            🏠 MENU
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Leaderboard ──────────────────────────────────────────────────────────────

function Leaderboard({ onBack }: { onBack: () => void }) {
  const { data: scores, isLoading, error } = useTopScores(10);

  const rankEmoji = (r: number) =>
    r === 1 ? "🥇" : r === 2 ? "🥈" : r === 3 ? "🥉" : `${r}.`;

  return (
    <div className="min-h-screen indian-bg flex flex-col p-4">
      <div className="max-w-lg mx-auto w-full animate-slide-up">
        <div className="flex items-center gap-3 mb-4">
          <button
            type="button"
            data-ocid="leaderboard.back_button"
            className="card-indian p-2 rounded-lg text-white/70 hover:text-white transition-colors"
            onClick={onBack}
          >
            ← Back
          </button>
        </div>

        <TricolorHeader title="HALL OF FAME" />

        {isLoading ? (
          <div
            data-ocid="leaderboard.loading_state"
            className="flex items-center justify-center py-16 text-white/40"
          >
            <div className="flex flex-col items-center gap-3">
              <OmSymbol size={40} />
              <span className="text-sm">Loading scores...</span>
            </div>
          </div>
        ) : error ? (
          <div
            data-ocid="leaderboard.error_state"
            className="text-center py-12 text-crimson"
          >
            Failed to load scores
          </div>
        ) : !scores?.length ? (
          <div
            data-ocid="leaderboard.empty_state"
            className="text-center py-16 flex flex-col items-center gap-4"
          >
            <OmSymbol size={48} />
            <p className="text-white/40 text-sm">
              No scores yet! Be the first to ride!
            </p>
          </div>
        ) : (
          <ScrollArea className="h-[60vh]">
            <div data-ocid="leaderboard.table" className="flex flex-col gap-2">
              {scores.map((entry: ScoreEntry, idx: number) => {
                const charInfo = CHARACTERS.find(
                  (c) => c.id === entry.characterId,
                );
                const bikeInfo = BIKES.find((b) => b.id === entry.bikeId);
                return (
                  <div
                    // biome-ignore lint/suspicious/noArrayIndexKey: leaderboard rank is the natural key
                    key={idx}
                    className={`card-indian rounded-xl p-3 flex items-center gap-3 ${idx < 3 ? "border-saffron/30" : ""}`}
                  >
                    <span className="text-xl w-8 text-center">
                      {rankEmoji(idx + 1)}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-white truncate">
                        {entry.playerName}
                      </div>
                      <div className="text-xs text-white/40 flex gap-2">
                        <span>
                          {charInfo?.emoji} {charInfo?.name}
                        </span>
                        <span>•</span>
                        <span>
                          {bikeInfo?.emoji} {bikeInfo?.name}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-saffron font-bold font-mono">
                        {Number(entry.score).toLocaleString()}
                      </div>
                      <div className="text-xs text-white/40">
                        {Number(entry.distance)}m · {Number(entry.coins)}🪙
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        )}
      </div>
    </div>
  );
}

// ─── Settings ─────────────────────────────────────────────────────────────────

function Settings({ onBack }: { onBack: () => void }) {
  const [sound, setSound] = useState(true);

  return (
    <div className="min-h-screen indian-bg flex flex-col p-4">
      <div className="max-w-lg mx-auto w-full animate-slide-up">
        <div className="flex items-center gap-3 mb-4">
          <button
            type="button"
            data-ocid="settings.back_button"
            className="card-indian p-2 rounded-lg text-white/70 hover:text-white transition-colors"
            onClick={onBack}
          >
            ← Back
          </button>
        </div>

        <TricolorHeader title="SETTINGS" />

        <div className="flex flex-col gap-4">
          {/* Sound toggle */}
          <div className="card-indian rounded-xl p-4 flex items-center justify-between">
            <div>
              <Label className="text-white font-bold">Sound Effects</Label>
              <p className="text-xs text-white/40 mt-0.5">
                Horn, engine, collect sounds
              </p>
            </div>
            <Switch
              data-ocid="settings.sound_toggle"
              checked={sound}
              onCheckedChange={setSound}
            />
          </div>

          {/* Controls */}
          <div className="card-indian rounded-xl p-4">
            <h3 className="text-white font-bold mb-3">🎮 Controls</h3>
            <div className="flex flex-col gap-2 text-sm">
              {[
                ["← → or A D", "Move Left / Right"],
                ["↑ or W", "Speed Up"],
                ["↓ or S", "Slow Down"],
                ["SPACE", "🚀 Boost (×3 uses)"],
                ["H", "📯 Horn"],
                ["P / ESC", "⏸ Pause"],
              ].map(([key, action]) => (
                <div
                  key={key}
                  className="flex items-center justify-between gap-4"
                >
                  <code className="text-saffron bg-white/5 px-2 py-0.5 rounded text-xs font-mono">
                    {key}
                  </code>
                  <span className="text-white/60 text-xs">{action}</span>
                </div>
              ))}
            </div>
          </div>

          {/* About */}
          <div className="card-indian rounded-xl p-4">
            <h3 className="text-white font-bold mb-2">ℹ️ About OM Bike Rider</h3>
            <p className="text-white/50 text-xs leading-relaxed">
              An Indian highway driving game. Dodge traffic, collect coins, and
              score high! Inspired by classic Indian bike games with a spiritual
              touch — ॐ guides your ride.
            </p>
          </div>

          {/* Tips */}
          <div className="card-indian rounded-xl p-4 border-saffron/20">
            <h3 className="text-saffron font-bold mb-2">💡 Tips</h3>
            <ul className="text-white/50 text-xs leading-relaxed space-y-1">
              <li>• Collect ₹ coins for bonus points</li>
              <li>• Use Boost wisely — only 3 per run!</li>
              <li>• Traffic speeds up over time!</li>
              <li>• After a hit, you have 1.5s invincibility</li>
              <li>• Stay in the center lane to have more escape routes</li>
            </ul>
          </div>
        </div>

        {/* Footer */}
        <p className="text-white/20 text-xs text-center mt-6">
          © {new Date().getFullYear()}. Built with ❤️ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            className="underline hover:text-white/40 transition-colors"
            target="_blank"
            rel="noopener noreferrer"
          >
            caffeine.ai
          </a>
        </p>
      </div>
    </div>
  );
}

// ─── App Root ─────────────────────────────────────────────────────────────────

function AppInner() {
  const [screen, setScreen] = useState<Screen>("menu");
  const [prevScreen, setPrevScreen] = useState<Screen>("menu");
  const [selectedChar, setSelectedChar] = useState<CharacterId>("rahul");
  const [selectedBike, setSelectedBike] = useState<BikeId>("bullet");
  const [gameKey, setGameKey] = useState(0);
  const [gameOverData, setGameOverData] = useState<{
    score: number;
    distance: number;
    coins: number;
  } | null>(null);

  const navigate = (s: Screen) => {
    setPrevScreen(screen);
    setScreen(s);
  };

  const startGame = () => {
    setGameKey((k) => k + 1);
    setGameOverData(null);
    setScreen("game");
  };

  const handleGameOver = (score: number, distance: number, coins: number) => {
    setGameOverData({ score, distance, coins });
    setScreen("gameover");
  };

  const handlePause = () => {
    setScreen("pause");
  };

  const handleResume = () => {
    setScreen("game");
  };

  const handleRestart = () => {
    startGame();
  };

  // Update document title
  useEffect(() => {
    document.title = "OM Bike Rider — Indian Highway Game";
    const meta = document.createElement("meta");
    meta.name = "description";
    meta.content =
      "OM Bike Rider — Dodge traffic, collect coins, and ride like a true Indian highway champion!";
    document.head.appendChild(meta);
    return () => {
      document.head.removeChild(meta);
    };
  }, []);

  return (
    <div className="fixed inset-0 overflow-hidden">
      {/* Game screen */}
      {(screen === "game" || screen === "pause") && (
        <div className="absolute inset-0">
          <Game
            key={gameKey}
            bikeId={selectedBike}
            characterId={selectedChar}
            onPause={handlePause}
            onGameOver={handleGameOver}
          />
          {screen === "pause" && (
            <PauseMenu
              onResume={handleResume}
              onRestart={handleRestart}
              onMenu={() => navigate("menu")}
            />
          )}
        </div>
      )}

      {/* Game Over overlay */}
      {screen === "gameover" && gameOverData && (
        <div className="absolute inset-0">
          {/* Dark game background */}
          <div className="w-full h-full indian-bg" />
          <GameOverScreen
            score={gameOverData.score}
            distance={gameOverData.distance}
            coins={gameOverData.coins}
            characterId={selectedChar}
            bikeId={selectedBike}
            onRestart={handleRestart}
            onMenu={() => navigate("menu")}
          />
        </div>
      )}

      {/* Other screens */}
      {screen === "menu" && (
        <MainMenu
          onNavigate={(s) => {
            if (s === "game") {
              startGame();
            } else {
              navigate(s);
            }
          }}
        />
      )}

      {screen === "character" && (
        <CharacterSelect
          selected={selectedChar}
          onSelect={setSelectedChar}
          onBack={() =>
            navigate(prevScreen === "character" ? "menu" : prevScreen)
          }
        />
      )}

      {screen === "bike" && (
        <BikeSelect
          selected={selectedBike}
          onSelect={setSelectedBike}
          onBack={() => navigate(prevScreen === "bike" ? "menu" : prevScreen)}
        />
      )}

      {screen === "leaderboard" && (
        <Leaderboard onBack={() => navigate("menu")} />
      )}

      {screen === "settings" && <Settings onBack={() => navigate("menu")} />}

      <Toaster />
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppInner />
    </QueryClientProvider>
  );
}
