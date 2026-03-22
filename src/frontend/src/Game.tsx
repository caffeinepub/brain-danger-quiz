import React, { useRef, useEffect, useCallback, useState } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

export type BikeId =
  | "bullet"
  | "scooter"
  | "sports"
  | "truck"
  | "auto"
  | "cycle";
export type CharacterId =
  | "rahul"
  | "vikram"
  | "raju"
  | "priya"
  | "baba"
  | "rocky";

interface NPC {
  id: number;
  x: number;
  y: number;
  w: number;
  h: number;
  speed: number;
  type: "car" | "truck" | "auto" | "bus" | "cycle";
  color: string;
  color2: string;
  lane: number;
}

interface Coin {
  id: number;
  x: number;
  y: number;
  r: number;
  collected: boolean;
}

interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  r: number;
}

interface GameState {
  phase: "playing" | "paused" | "dead";
  playerX: number;
  playerY: number;
  playerSpeed: number;
  health: number;
  maxHealth: number;
  score: number;
  distance: number;
  coins: number;
  boosts: number;
  boosting: boolean;
  boostTimer: number;
  roadOffset: number;
  npcs: NPC[];
  coinItems: Coin[];
  particles: Particle[];
  hornTimer: number;
  nextNpcId: number;
  nextCoinId: number;
  nextParticleId: number;
  spawnTimer: number;
  coinSpawnTimer: number;
  difficultyFactor: number;
  invincibleTimer: number;
  treeSeed: number[];
  treeX: number[];
}

interface GameProps {
  bikeId: BikeId;
  characterId: CharacterId;
  onPause: () => void;
  onGameOver: (score: number, distance: number, coins: number) => void;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const ROAD_WIDTH_RATIO = 0.62;
const PLAYER_W = 32;
const PLAYER_H = 56;
const MAX_HEALTH = 5;
const INITIAL_SPEED = 160;
const MAX_SPEED = 480;
const BOOST_SPEED = 600;
const BOOST_DURATION = 3.0;
const BOOST_MAX = 3;

const BIKE_COLORS: Record<BikeId, string> = {
  bullet: "#2a2a2a",
  scooter: "#e85d04",
  sports: "#0077b6",
  truck: "#6b4226",
  auto: "#f7c948",
  cycle: "#2d6a4f",
};

const BIKE_COLORS2: Record<BikeId, string> = {
  bullet: "#555",
  scooter: "#ff7b28",
  sports: "#00b4d8",
  truck: "#8b5e3c",
  auto: "#ffe082",
  cycle: "#40916c",
};

const CHAR_COLORS: Record<CharacterId, string> = {
  rahul: "#f4a261",
  vikram: "#2b2d42",
  raju: "#e9c46a",
  priya: "#e76f51",
  baba: "#f2cc8f",
  rocky: "#6d6875",
};

const NPC_TYPES: NPC["type"][] = ["car", "truck", "auto", "bus", "cycle"];
const NPC_COLORS = [
  "#e63946",
  "#457b9d",
  "#f4a261",
  "#2a9d8f",
  "#e9c46a",
  "#a8dadc",
  "#6d4c41",
];
const NPC_COLORS2 = [
  "#ff6b6b",
  "#74b3ce",
  "#f7b267",
  "#52b788",
  "#f0c05a",
  "#bee0e8",
  "#8d6e63",
];

const LANES = 3; // left, center, right
const LANE_OFFSETS = [0.22, 0.5, 0.78]; // fraction of road width

// ─── Drawing Helpers ──────────────────────────────────────────────────────────

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawPlayerBike(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  bikeId: BikeId,
  charId: CharacterId,
  boosting: boolean,
) {
  const cx = x - PLAYER_W / 2;
  const cy = y - PLAYER_H / 2;
  const bColor = BIKE_COLORS[bikeId];
  const bColor2 = BIKE_COLORS2[bikeId];
  const cColor = CHAR_COLORS[charId];

  if (boosting) {
    ctx.shadowBlur = 20;
    ctx.shadowColor = "#ff6b00";
  }

  // Wheels
  ctx.fillStyle = "#1a1a1a";
  ctx.beginPath();
  ctx.ellipse(
    cx + PLAYER_W * 0.5,
    cy + PLAYER_H * 0.12,
    8,
    5,
    0,
    0,
    Math.PI * 2,
  );
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(
    cx + PLAYER_W * 0.5,
    cy + PLAYER_H * 0.88,
    9,
    5,
    0,
    0,
    Math.PI * 2,
  );
  ctx.fill();

  // Bike body
  ctx.fillStyle = bColor;
  drawRoundRect(
    ctx,
    cx + 4,
    cy + PLAYER_H * 0.25,
    PLAYER_W - 8,
    PLAYER_H * 0.58,
    6,
  );
  ctx.fill();

  // Bike detail stripe
  ctx.fillStyle = bColor2;
  drawRoundRect(
    ctx,
    cx + 6,
    cy + PLAYER_H * 0.35,
    PLAYER_W - 12,
    PLAYER_H * 0.2,
    3,
  );
  ctx.fill();

  // Handlebars
  ctx.fillStyle = "#888";
  ctx.fillRect(cx + 2, cy + PLAYER_H * 0.22, PLAYER_W - 4, 4);

  // Headlight
  ctx.fillStyle = "#ffe082";
  ctx.beginPath();
  ctx.ellipse(
    cx + PLAYER_W * 0.5,
    cy + PLAYER_H * 0.12,
    5,
    3,
    0,
    0,
    Math.PI * 2,
  );
  ctx.fill();

  // Rider body
  ctx.fillStyle = cColor;
  drawRoundRect(
    ctx,
    cx + 8,
    cy + PLAYER_H * 0.1,
    PLAYER_W - 16,
    PLAYER_H * 0.28,
    5,
  );
  ctx.fill();

  // Rider head
  ctx.fillStyle = cColor;
  ctx.beginPath();
  ctx.arc(cx + PLAYER_W * 0.5, cy + PLAYER_H * 0.06, 7, 0, Math.PI * 2);
  ctx.fill();

  // Helmet
  ctx.fillStyle = bColor;
  ctx.beginPath();
  ctx.arc(cx + PLAYER_W * 0.5, cy + PLAYER_H * 0.055, 7, Math.PI, 0);
  ctx.fill();

  ctx.shadowBlur = 0;
}

function drawNPC(ctx: CanvasRenderingContext2D, npc: NPC) {
  const { x, y, w, h, type, color, color2 } = npc;

  switch (type) {
    case "car": {
      ctx.fillStyle = color;
      drawRoundRect(ctx, x - w / 2, y - h / 2, w, h, 5);
      ctx.fill();
      // Windshield
      ctx.fillStyle = "rgba(180,230,255,0.5)";
      drawRoundRect(ctx, x - w / 2 + 4, y - h / 2 + 6, w - 8, h * 0.3, 3);
      ctx.fill();
      // Wheels
      ctx.fillStyle = "#1a1a1a";
      for (const [wx, wy] of [
        [x - w * 0.3, y - h * 0.42],
        [x + w * 0.3, y - h * 0.42],
        [x - w * 0.3, y + h * 0.42],
        [x + w * 0.3, y + h * 0.42],
      ]) {
        ctx.beginPath();
        ctx.ellipse(wx, wy, 5, 3, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case "truck": {
      ctx.fillStyle = "#8b6e52";
      ctx.fillRect(x - w / 2, y - h / 2, w, h * 0.4);
      ctx.fillStyle = color;
      ctx.fillRect(x - w / 2, y - h * 0.1, w, h * 0.6);
      ctx.fillStyle = "rgba(180,230,255,0.4)";
      ctx.fillRect(x - w / 2 + 4, y - h / 2 + 4, w - 8, h * 0.2);
      ctx.fillStyle = "#1a1a1a";
      for (const [wx, wy] of [
        [x - w * 0.35, y + h * 0.45],
        [x + w * 0.35, y + h * 0.45],
        [x - w * 0.35, y - h * 0.1],
        [x + w * 0.35, y - h * 0.1],
      ]) {
        ctx.beginPath();
        ctx.ellipse(wx, wy, 6, 4, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case "auto": {
      ctx.fillStyle = "#f7c948";
      // Triangular body
      ctx.beginPath();
      ctx.moveTo(x, y - h / 2);
      ctx.lineTo(x + w / 2, y + h * 0.3);
      ctx.lineTo(x - w / 2, y + h * 0.3);
      ctx.closePath();
      ctx.fill();
      // Black top
      ctx.fillStyle = "#333";
      ctx.beginPath();
      ctx.moveTo(x, y - h / 2 + 4);
      ctx.lineTo(x + w * 0.4, y - h * 0.1);
      ctx.lineTo(x - w * 0.4, y - h * 0.1);
      ctx.closePath();
      ctx.fill();
      // Base
      ctx.fillStyle = "#f7c948";
      ctx.fillRect(x - w / 2, y + h * 0.3, w, h * 0.2);
      ctx.fillStyle = "#1a1a1a";
      for (const [wx, wy] of [
        [x, y + h * 0.48],
        [x - w * 0.38, y + h * 0.48],
        [x + w * 0.38, y + h * 0.48],
      ]) {
        ctx.beginPath();
        ctx.arc(wx, wy, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case "bus": {
      ctx.fillStyle = color;
      drawRoundRect(ctx, x - w / 2, y - h / 2, w, h, 4);
      ctx.fill();
      // Windows
      ctx.fillStyle = "rgba(180,230,255,0.5)";
      for (let i = 0; i < 3; i++) {
        ctx.fillRect(x - w / 2 + 4, y - h / 2 + 8 + i * 14, w - 8, 8);
      }
      ctx.fillStyle = "#1a1a1a";
      for (const [fx, fy] of [
        [-0.35, 0.46],
        [0.35, 0.46],
        [-0.35, -0.46],
        [0.35, -0.46],
      ]) {
        ctx.beginPath();
        ctx.ellipse(x + w * fx, y + h * fy, 6, 4, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case "cycle": {
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      // Frame
      ctx.beginPath();
      ctx.moveTo(x, y - h * 0.3);
      ctx.lineTo(x - w * 0.35, y + h * 0.35);
      ctx.moveTo(x, y - h * 0.3);
      ctx.lineTo(x + w * 0.35, y + h * 0.35);
      ctx.moveTo(x - w * 0.35, y + h * 0.35);
      ctx.lineTo(x + w * 0.35, y + h * 0.35);
      ctx.stroke();
      // Wheels
      ctx.fillStyle = "none";
      ctx.strokeStyle = "#555";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x - w * 0.35, y + h * 0.35, 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + w * 0.35, y + h * 0.35, 7, 0, Math.PI * 2);
      ctx.stroke();
      // Rider
      ctx.fillStyle = color2;
      ctx.beginPath();
      ctx.arc(x, y - h * 0.45, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 1;
      break;
    }
  }
}

function drawRoad(
  ctx: CanvasRenderingContext2D,
  cw: number,
  ch: number,
  roadOffset: number,
) {
  const roadLeft = (cw * (1 - ROAD_WIDTH_RATIO)) / 2;
  const roadW = cw * ROAD_WIDTH_RATIO;

  // Grass left
  ctx.fillStyle = "#1a3a1a";
  ctx.fillRect(0, 0, roadLeft, ch);
  // Grass right
  ctx.fillRect(roadLeft + roadW, 0, cw - roadLeft - roadW, ch);

  // Dirt strip
  ctx.fillStyle = "#2d1f0e";
  ctx.fillRect(roadLeft - 12, 0, 12, ch);
  ctx.fillRect(roadLeft + roadW, 0, 12, ch);

  // Road surface
  ctx.fillStyle = "#1e1e1e";
  ctx.fillRect(roadLeft, 0, roadW, ch);

  // Road edge lines
  ctx.strokeStyle = "#ffffff44";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(roadLeft, 0);
  ctx.lineTo(roadLeft, ch);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(roadLeft + roadW, 0);
  ctx.lineTo(roadLeft + roadW, ch);
  ctx.stroke();

  // Dashed center lines
  const dashLen = 40;
  const gapLen = 30;
  const total = dashLen + gapLen;
  const offset = roadOffset % total;
  ctx.strokeStyle = "#ffffff55";
  ctx.lineWidth = 2;
  ctx.setLineDash([dashLen, gapLen]);
  ctx.lineDashOffset = -offset;

  // Lane lines at 1/3 and 2/3
  for (const frac of [1 / 3, 2 / 3]) {
    const lx = roadLeft + roadW * frac;
    ctx.beginPath();
    ctx.moveTo(lx, 0);
    ctx.lineTo(lx, ch);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // Center double line
  ctx.strokeStyle = "#ffcc0033";
  ctx.lineWidth = 2;
  const cx2 = roadLeft + roadW / 2;
  ctx.beginPath();
  ctx.moveTo(cx2 - 4, 0);
  ctx.lineTo(cx2 - 4, ch);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx2 + 4, 0);
  ctx.lineTo(cx2 + 4, ch);
  ctx.stroke();
}

function drawTrees(
  ctx: CanvasRenderingContext2D,
  _cw: number,
  ch: number,
  treeX: number[],
  treeSeed: number[],
  roadOffset: number,
) {
  for (let i = 0; i < treeX.length; i++) {
    const tx = treeX[i];
    const ty = ((treeSeed[i] + roadOffset * 0.4) % (ch + 120)) - 60;
    const xPos = tx;
    const trunkH = 22 + (treeSeed[i] % 10);
    const radius = 14 + (treeSeed[i] % 8);

    // Trunk
    ctx.fillStyle = "#5c3d11";
    ctx.fillRect(xPos - 3, ty, 6, trunkH);

    // Foliage
    ctx.fillStyle = `rgba(${22 + (treeSeed[i] % 30)}, ${90 + (treeSeed[i] % 40)}, ${22 + (treeSeed[i] % 20)}, 0.9)`;
    ctx.beginPath();
    ctx.arc(xPos, ty - radius * 0.3, radius, 0, Math.PI * 2);
    ctx.fill();

    // Darker overlay
    ctx.fillStyle = "rgba(0,0,0,0.2)";
    ctx.beginPath();
    ctx.arc(xPos + 2, ty - radius * 0.3 + 2, radius * 0.7, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawParticles(ctx: CanvasRenderingContext2D, particles: Particle[]) {
  for (const p of particles) {
    const alpha = p.life / p.maxLife;
    ctx.fillStyle = `rgba(180, 150, 100, ${alpha * 0.5})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r * alpha, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawCoins(ctx: CanvasRenderingContext2D, coins: Coin[]) {
  for (const c of coins) {
    if (c.collected) continue;
    ctx.fillStyle = "#f7c948";
    ctx.strokeStyle = "#e6a817";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // ₹ symbol
    ctx.fillStyle = "#7a5200";
    ctx.font = `bold ${c.r * 1.2}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("₹", c.x, c.y);
  }
}

function drawHornEffect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  timer: number,
) {
  if (timer <= 0) return;
  const alpha = Math.min(1, timer);
  ctx.fillStyle = `rgba(255, 230, 100, ${alpha * 0.9})`;
  ctx.font = "bold 20px Cabinet Grotesk, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("📯 BEEP!", x, y - 60);
}

// ─── HUD ─────────────────────────────────────────────────────────────────────

function HUD({
  health,
  maxHealth,
  score,
  distance,
  coins,
  boosts,
  boosting,
  speed,
  onPause,
  onHorn,
  onBoost,
}: {
  health: number;
  maxHealth: number;
  score: number;
  distance: number;
  coins: number;
  boosts: number;
  boosting: boolean;
  speed: number;
  onPause: () => void;
  onHorn: () => void;
  onBoost: () => void;
}) {
  return (
    <div className="absolute inset-x-0 top-0 z-10 pointer-events-none">
      {/* Top HUD bar */}
      <div className="hud-bg flex items-center justify-between px-3 py-2 gap-2">
        <div className="flex items-center gap-2">
          {/* Health hearts */}
          <div className="flex gap-1">
            {Array.from({ length: maxHealth }, (_, i) => (
              <span
                // biome-ignore lint/suspicious/noArrayIndexKey: heart slots are positional
                key={i}
                className={`text-lg ${i < health ? "text-red-500" : "text-gray-700"}`}
              >
                {i < health ? "❤️" : "🖤"}
              </span>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-4 text-xs font-mono">
          <div className="text-yellow-300">
            ⭐ {Math.floor(score).toLocaleString()}
          </div>
          <div className="text-blue-300">📏 {Math.floor(distance)}m</div>
          <div className="text-yellow-400">🪙 {coins}</div>
          <div className={`${speed > 400 ? "text-red-400" : "text-green-400"}`}>
            {Math.floor(speed)} km/h
          </div>
        </div>
        <button
          type="button"
          data-ocid="game.pause_button"
          className="pointer-events-auto hud-bg px-3 py-1 rounded text-white text-sm font-bold hover:bg-white/20 transition-colors"
          onClick={onPause}
        >
          ⏸
        </button>
      </div>

      {/* Bottom HUD controls */}
      <div className="absolute bottom-4 left-0 right-0 flex justify-between px-4 pointer-events-auto">
        {/* Horn */}
        <button
          type="button"
          data-ocid="game.horn_button"
          className="w-14 h-14 rounded-full hud-bg border border-yellow-500/40 text-yellow-400 text-xl font-bold flex items-center justify-center active:scale-95 transition-transform touch-manipulation"
          onClick={onHorn}
        >
          📯
        </button>

        {/* Boost */}
        <button
          type="button"
          data-ocid="game.boost_button"
          className={`px-6 h-14 rounded-full hud-bg border text-sm font-bold flex items-center gap-2 active:scale-95 transition-all touch-manipulation ${
            boosts > 0
              ? "border-orange-500/60 text-orange-400"
              : "border-gray-700 text-gray-600 opacity-50"
          } ${boosting ? "animate-pulse" : ""}`}
          onClick={onBoost}
          disabled={boosts === 0}
        >
          🚀 BOOST ×{boosts}
        </button>
      </div>
    </div>
  );
}

// ─── Main Game Component ──────────────────────────────────────────────────────

export default function Game({
  bikeId,
  characterId,
  onPause,
  onGameOver,
}: GameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<GameState | null>(null);
  const keysRef = useRef<Record<string, boolean>>({});
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const [hudData, setHudData] = useState({
    health: MAX_HEALTH,
    score: 0,
    distance: 0,
    coins: 0,
    boosts: BOOST_MAX,
    boosting: false,
    speed: INITIAL_SPEED,
  });

  const triggerHorn = useCallback(() => {
    if (stateRef.current) {
      stateRef.current.hornTimer = 1.5;
    }
  }, []);

  const triggerBoost = useCallback(() => {
    const s = stateRef.current;
    if (!s || s.boosts <= 0 || s.boosting) return;
    s.boosts -= 1;
    s.boosting = true;
    s.boostTimer = BOOST_DURATION;
  }, []);

  const initState = useCallback((cw: number, ch: number): GameState => {
    const roadLeft = (cw * (1 - ROAD_WIDTH_RATIO)) / 2;
    const roadW = cw * ROAD_WIDTH_RATIO;

    // Generate trees
    const treeSeed: number[] = [];
    const treeXArr: number[] = [];
    for (let i = 0; i < 20; i++) {
      treeSeed.push(Math.random() * 2000);
      // Left side or right side
      if (i < 10) {
        treeXArr.push(roadLeft * 0.1 + Math.random() * (roadLeft * 0.8));
      } else {
        treeXArr.push(roadLeft + roadW + 10 + Math.random() * (roadLeft * 0.8));
      }
    }

    return {
      phase: "playing",
      playerX: cw / 2,
      playerY: ch * 0.78,
      playerSpeed: INITIAL_SPEED,
      health: MAX_HEALTH,
      maxHealth: MAX_HEALTH,
      score: 0,
      distance: 0,
      coins: 0,
      boosts: BOOST_MAX,
      boosting: false,
      boostTimer: 0,
      roadOffset: 0,
      npcs: [],
      coinItems: [],
      particles: [],
      hornTimer: 0,
      nextNpcId: 1,
      nextCoinId: 1,
      nextParticleId: 1,
      spawnTimer: 0,
      coinSpawnTimer: 0,
      difficultyFactor: 1,
      invincibleTimer: 0,
      treeSeed,
      treeX: treeXArr,
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d")!;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
      if (stateRef.current) {
        const roadLeft = (canvas.width * (1 - ROAD_WIDTH_RATIO)) / 2;
        const roadW = canvas.width * ROAD_WIDTH_RATIO;
        stateRef.current.playerX = canvas.width / 2;
        // Regenerate trees
        const treeSeed: number[] = [];
        const treeXArr: number[] = [];
        for (let i = 0; i < 20; i++) {
          treeSeed.push(Math.random() * 2000);
          if (i < 10) {
            treeXArr.push(roadLeft * 0.1 + Math.random() * (roadLeft * 0.8));
          } else {
            treeXArr.push(
              roadLeft + roadW + 10 + Math.random() * (roadLeft * 0.8),
            );
          }
        }
        stateRef.current.treeSeed = treeSeed;
        stateRef.current.treeX = treeXArr;
      } else {
        stateRef.current = initState(canvas.width, canvas.height);
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    // Keyboard handlers
    const onKeyDown = (e: KeyboardEvent) => {
      keysRef.current[e.code] = true;
      if (e.code === "KeyH") triggerHorn();
      if (e.code === "Space") {
        e.preventDefault();
        triggerBoost();
      }
      if (e.code === "KeyP" || e.code === "Escape") {
        if (stateRef.current?.phase === "playing") onPause();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);

    // Game loop
    const loop = (ts: number) => {
      const dt = Math.min((ts - lastTimeRef.current) / 1000, 0.05);
      lastTimeRef.current = ts;

      const s = stateRef.current;
      if (!s || s.phase !== "playing") {
        rafRef.current = requestAnimationFrame(loop);
        return;
      }

      const cw = canvas.width;
      const ch = canvas.height;
      const roadLeft = (cw * (1 - ROAD_WIDTH_RATIO)) / 2;
      const roadW = cw * ROAD_WIDTH_RATIO;
      const keys = keysRef.current;

      // ── Update ──────────────────────────────────────────────────────────────

      // Difficulty
      s.difficultyFactor = 1 + s.distance / 800;

      // Player speed
      const baseSpeed = INITIAL_SPEED + (s.distance / 400) * 60;
      let targetSpeed = Math.min(baseSpeed, MAX_SPEED);
      if (keys.ArrowUp || keys.KeyW)
        targetSpeed = Math.min(targetSpeed * 1.3, MAX_SPEED);
      if (keys.ArrowDown || keys.KeyS) targetSpeed = targetSpeed * 0.6;
      if (s.boosting) targetSpeed = BOOST_SPEED;

      s.playerSpeed += (targetSpeed - s.playerSpeed) * dt * 5;

      // Boost timer
      if (s.boosting) {
        s.boostTimer -= dt;
        if (s.boostTimer <= 0) {
          s.boosting = false;
          s.boostTimer = 0;
        }
      }

      // Horn timer
      s.hornTimer = Math.max(0, s.hornTimer - dt);

      // Player movement
      const moveSpeed = 280;
      if (keys.ArrowLeft || keys.KeyA) {
        s.playerX -= moveSpeed * dt;
      }
      if (keys.ArrowRight || keys.KeyD) {
        s.playerX += moveSpeed * dt;
      }

      // Clamp to road
      const playerLeft = roadLeft + PLAYER_W / 2 + 8;
      const playerRight = roadLeft + roadW - PLAYER_W / 2 - 8;
      s.playerX = Math.max(playerLeft, Math.min(playerRight, s.playerX));

      // Vertical bounds
      const minY = ch * 0.15;
      const maxY = ch * 0.88;
      if (keys.ArrowUp || keys.KeyW)
        s.playerY = Math.max(s.playerY - 100 * dt, minY);
      if (keys.ArrowDown || keys.KeyS)
        s.playerY = Math.min(s.playerY + 60 * dt, maxY);

      // Road scrolling
      s.roadOffset += s.playerSpeed * dt;
      s.distance += s.playerSpeed * dt * 0.01;
      s.score += s.playerSpeed * dt * 0.05 * s.difficultyFactor;

      // Invincibility after hit
      if (s.invincibleTimer > 0) s.invincibleTimer -= dt;

      // ── Spawn NPCs ──────────────────────────────────────────────────────────
      s.spawnTimer -= dt;
      const spawnInterval = Math.max(0.6, 2.2 - s.difficultyFactor * 0.3);
      if (s.spawnTimer <= 0) {
        s.spawnTimer = spawnInterval + Math.random() * 0.5;
        const npcType = NPC_TYPES[Math.floor(Math.random() * NPC_TYPES.length)];
        const lane = Math.floor(Math.random() * LANES);
        const laneX = roadLeft + roadW * LANE_OFFSETS[lane];
        const colorIdx = Math.floor(Math.random() * NPC_COLORS.length);

        let nw = 28;
        let nh = 50;
        if (npcType === "truck") {
          nw = 34;
          nh = 70;
        } else if (npcType === "bus") {
          nw = 38;
          nh = 80;
        } else if (npcType === "cycle") {
          nw = 22;
          nh = 40;
        } else if (npcType === "auto") {
          nw = 26;
          nh = 44;
        }

        const npcSpeed = (80 + Math.random() * 60) * s.difficultyFactor;

        s.npcs.push({
          id: s.nextNpcId++,
          x: laneX + (Math.random() - 0.5) * 20,
          y: -nh,
          w: nw,
          h: nh,
          speed: npcSpeed,
          type: npcType,
          lane,
          color: NPC_COLORS[colorIdx],
          color2: NPC_COLORS2[colorIdx],
        });
      }

      // ── Spawn Coins ─────────────────────────────────────────────────────────
      s.coinSpawnTimer -= dt;
      if (s.coinSpawnTimer <= 0) {
        s.coinSpawnTimer = 1.5 + Math.random() * 2;
        const cx = roadLeft + roadW * 0.15 + Math.random() * roadW * 0.7;
        s.coinItems.push({
          id: s.nextCoinId++,
          x: cx,
          y: -10,
          r: 10,
          collected: false,
        });
      }

      // ── Update NPCs ─────────────────────────────────────────────────────────
      s.npcs = s.npcs.filter((npc) => {
        npc.y += (npc.speed + s.playerSpeed * 0.8) * dt;
        return npc.y < ch + 100;
      });

      // ── Update Coins ────────────────────────────────────────────────────────
      s.coinItems = s.coinItems.filter((c) => {
        if (!c.collected) c.y += (s.playerSpeed * 0.8 + 60) * dt;
        return c.y < ch + 30 && !c.collected;
      });

      // ── Collision: player vs NPC ─────────────────────────────────────────────
      if (s.invincibleTimer <= 0) {
        for (const npc of s.npcs) {
          const dx = Math.abs(s.playerX - npc.x);
          const dy = Math.abs(s.playerY - npc.y);
          if (
            dx < PLAYER_W / 2 + npc.w / 2 - 6 &&
            dy < PLAYER_H / 2 + npc.h / 2 - 10
          ) {
            s.health -= 1;
            s.invincibleTimer = 1.5;
            // Push player back
            s.playerY = Math.min(s.playerY + 30, maxY);
            // Spawn hit particles
            for (let i = 0; i < 8; i++) {
              s.particles.push({
                id: s.nextParticleId++,
                x: s.playerX,
                y: s.playerY,
                vx: (Math.random() - 0.5) * 80,
                vy: (Math.random() - 0.5) * 80,
                life: 0.6,
                maxLife: 0.6,
                r: 4,
              });
            }
            if (s.health <= 0) {
              s.phase = "dead";
              onGameOver(Math.floor(s.score), Math.floor(s.distance), s.coins);
            }
            break;
          }
        }
      }

      // ── Collision: player vs Coins ────────────────────────────────────────────
      for (const c of s.coinItems) {
        if (c.collected) continue;
        const dx = Math.abs(s.playerX - c.x);
        const dy = Math.abs(s.playerY - c.y);
        if (dx < PLAYER_W / 2 + c.r && dy < PLAYER_H / 2 + c.r) {
          c.collected = true;
          s.coins += 1;
          s.score += 10;
        }
      }

      // ── Update Particles ─────────────────────────────────────────────────────
      s.particles = s.particles.filter((p) => {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        return p.life > 0;
      });

      // ── Dust particles behind player ─────────────────────────────────────────
      if (Math.random() < 0.4) {
        s.particles.push({
          id: s.nextParticleId++,
          x: s.playerX + (Math.random() - 0.5) * 10,
          y: s.playerY + PLAYER_H / 2,
          vx: (Math.random() - 0.5) * 15,
          vy: 20 + Math.random() * 20,
          life: 0.4,
          maxLife: 0.4,
          r: 3,
        });
      }

      // ── Draw ─────────────────────────────────────────────────────────────────

      ctx.clearRect(0, 0, cw, ch);

      drawRoad(ctx, cw, ch, s.roadOffset);
      drawTrees(ctx, cw, ch, s.treeX, s.treeSeed, s.roadOffset);
      drawParticles(ctx, s.particles);

      // Draw coins
      drawCoins(ctx, s.coinItems);

      // Draw NPCs
      for (const npc of s.npcs) drawNPC(ctx, npc);

      // Draw player (flicker when invincible)
      const showPlayer =
        s.invincibleTimer <= 0 || Math.floor(s.invincibleTimer * 10) % 2 === 0;
      if (showPlayer) {
        drawPlayerBike(
          ctx,
          s.playerX,
          s.playerY,
          bikeId,
          characterId,
          s.boosting,
        );
      }

      drawHornEffect(ctx, s.playerX, s.playerY, s.hornTimer);

      // ── Update HUD ───────────────────────────────────────────────────────────
      setHudData({
        health: s.health,
        score: s.score,
        distance: s.distance,
        coins: s.coins,
        boosts: s.boosts,
        boosting: s.boosting,
        speed: s.playerSpeed,
      });

      rafRef.current = requestAnimationFrame(loop);
    };

    lastTimeRef.current = performance.now();
    rafRef.current = requestAnimationFrame(loop);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      ro.disconnect();
    };
  }, [
    bikeId,
    characterId,
    onPause,
    onGameOver,
    triggerHorn,
    triggerBoost,
    initState,
  ]);

  return (
    <div ref={containerRef} className="relative w-full h-full">
      <canvas
        ref={canvasRef}
        data-ocid="game.canvas_target"
        className="w-full h-full block"
        tabIndex={0}
      />
      <HUD
        health={hudData.health}
        maxHealth={MAX_HEALTH}
        score={hudData.score}
        distance={hudData.distance}
        coins={hudData.coins}
        boosts={hudData.boosts}
        boosting={hudData.boosting}
        speed={hudData.speed}
        onPause={onPause}
        onHorn={triggerHorn}
        onBoost={triggerBoost}
      />
    </div>
  );
}
