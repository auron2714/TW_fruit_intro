"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";

const ROUND_SECONDS = 15;
const BEST_SCORE_KEY = "kudamono_game_best";

const FRUIT_TYPES = [
  { name: "愛文芒果", image: "/images/mango.jpg", color: "#d97736" },
  { name: "黑珍珠蓮霧", image: "/images/wax-apple.jpg", color: "#a8383b" },
  { name: "玉荷包荔枝", image: "/images/lychee.jpg", color: "#c2565a" },
  { name: "金鑽鳳梨", image: "/images/pineapple.jpg", color: "#c9962c" },
  { name: "鳳梨釋迦", image: "/images/sugar-apple.jpg", color: "#587050" },
  { name: "麻豆文旦", image: "/images/pomelo.jpg", color: "#6f7d3a" },
] as const;

type GamePhase = "idle" | "playing" | "ended";

type FlyingFruit = {
  id: number;
  name: string;
  image: string;
  color: string;
  // normalized 0..100 percentages inside the arena
  x: number;
  y: number;
  vx: number; // % per second
  vy: number; // % per second
  rotation: number;
  spin: number; // deg per second
  size: number; // px
};

type JuiceDrop = {
  tx: number;
  ty: number;
  size: number;
  color: string;
};

type SliceBurst = {
  id: number;
  x: number;
  y: number;
  color: string;
  label: string;
  drops: JuiceDrop[];
};

function getRankComment(score: number): string {
  if (score >= 25) return "神級果農！眼明手快，堪稱旬果達人。";
  if (score >= 16) return "好身手！每一顆熟成的果實都逃不過你的眼睛。";
  if (score >= 8) return "表現不錯！再多練習一局就能打破紀錄。";
  return "輕鬆熱身完成，再點擊一次挑戰更高分吧！";
}

export default function FruitNinjaGame() {
  const [phase, setPhase] = useState<GamePhase>("idle");
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [bestScore, setBestScore] = useState(0);
  const [fruits, setFruits] = useState<FlyingFruit[]>([]);
  const [bursts, setBursts] = useState<SliceBurst[]>([]);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const nextIdRef = useRef(1);
  const phaseRef = useRef<GamePhase>("idle");
  const endTimeRef = useRef<number>(0);
  const lastFrameRef = useRef<number>(0);
  const spawnTimerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const noiseBufferRef = useRef<AudioBuffer | null>(null);
  const soundEnabledRef = useRef(true);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  const ensureAudio = useCallback(() => {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioContextClass) return null;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioContextClass();
    }
    if (audioCtxRef.current.state === "suspended") {
      audioCtxRef.current.resume();
    }
    if (!noiseBufferRef.current) {
      const ac = audioCtxRef.current;
      const len = Math.floor(ac.sampleRate * 0.25);
      const buffer = ac.createBuffer(1, len, ac.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      noiseBufferRef.current = buffer;
    }
    return audioCtxRef.current;
  }, []);

  const playSliceSound = useCallback(() => {
    if (!soundEnabledRef.current) return;
    const ac = ensureAudio();
    const noiseBuffer = noiseBufferRef.current;
    if (!ac || !noiseBuffer) return;

    const now = ac.currentTime;

    // 1. Crisp knife swoosh (bandpass noise sweep)
    const swoosh = ac.createBufferSource();
    swoosh.buffer = noiseBuffer;
    const filter = ac.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(3400 + Math.random() * 600, now);
    filter.frequency.exponentialRampToValueAtTime(700, now + 0.09);
    filter.Q.value = 1.8;

    const swooshGain = ac.createGain();
    swooshGain.gain.setValueAtTime(0.001, now);
    swooshGain.gain.linearRampToValueAtTime(0.24, now + 0.015);
    swooshGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

    swoosh.connect(filter).connect(swooshGain).connect(ac.destination);
    swoosh.start(now);
    swoosh.stop(now + 0.11);

    // 2. Juicy splash pop (quick downward pitch drop)
    const pop = ac.createOscillator();
    pop.type = "sine";
    pop.frequency.setValueAtTime(480 + Math.random() * 110, now + 0.01);
    pop.frequency.exponentialRampToValueAtTime(140, now + 0.11);

    const popGain = ac.createGain();
    popGain.gain.setValueAtTime(0.18, now + 0.01);
    popGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    pop.connect(popGain).connect(ac.destination);
    pop.start(now + 0.01);
    pop.stop(now + 0.13);

    // 3. Light bright chime for feedback
    const chime = ac.createOscillator();
    chime.type = "triangle";
    const notes = [659.25, 783.99, 880, 1046.5];
    chime.frequency.setValueAtTime(
      notes[Math.floor(Math.random() * notes.length)],
      now + 0.02
    );

    const chimeGain = ac.createGain();
    chimeGain.gain.setValueAtTime(0.06, now + 0.02);
    chimeGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    chime.connect(chimeGain).connect(ac.destination);
    chime.start(now + 0.02);
    chime.stop(now + 0.19);
  }, [ensureAudio]);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  // Load saved best score on mount
  useEffect(() => {
    try {
      const saved = Number(window.localStorage.getItem(BEST_SCORE_KEY) || "0");
      if (Number.isFinite(saved) && saved > 0) {
        setBestScore(saved);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const stopLoops = useCallback(() => {
    if (spawnTimerRef.current !== null) {
      window.clearInterval(spawnTimerRef.current);
      spawnTimerRef.current = null;
    }
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  useEffect(() => stopLoops, [stopLoops]);

  const spawnFruit = useCallback(() => {
    const type = FRUIT_TYPES[Math.floor(Math.random() * FRUIT_TYPES.length)];
    // 0: left, 1: right, 2: top, 3: bottom
    const side = Math.floor(Math.random() * 4);
    const id = nextIdRef.current++;

    let x = 50;
    let y = 50;
    let vx = 0;
    let vy = 0;
    const speed = 28 + Math.random() * 24; // % per second

    if (side === 0) {
      x = -8;
      y = 14 + Math.random() * 72;
      vx = speed;
      vy = (Math.random() - 0.5) * 26;
    } else if (side === 1) {
      x = 108;
      y = 14 + Math.random() * 72;
      vx = -speed;
      vy = (Math.random() - 0.5) * 26;
    } else if (side === 2) {
      x = 14 + Math.random() * 72;
      y = -12;
      vx = (Math.random() - 0.5) * 26;
      vy = speed;
    } else {
      x = 14 + Math.random() * 72;
      y = 112;
      vx = (Math.random() - 0.5) * 26;
      vy = -speed;
    }

    const newFruit: FlyingFruit = {
      id,
      name: type.name,
      image: type.image,
      color: type.color,
      x,
      y,
      vx,
      vy,
      rotation: Math.random() * 360,
      spin: (Math.random() - 0.5) * 260,
      size: 64 + Math.floor(Math.random() * 18),
    };

    setFruits((prev) => [...prev.slice(-14), newFruit]);
  }, []);

  const finishGame = useCallback(
    (finalScore: number) => {
      stopLoops();
      phaseRef.current = "ended";
      setPhase("ended");
      setTimeLeft(0);
      setFruits([]);
      setBestScore((prev) => {
        const nextBest = Math.max(prev, finalScore);
        if (nextBest > prev) {
          try {
            window.localStorage.setItem(BEST_SCORE_KEY, String(nextBest));
          } catch {
            // ignore
          }
        }
        return nextBest;
      });
    },
    [stopLoops]
  );

  const scoreRef = useRef(0);
  useEffect(() => {
    scoreRef.current = score;
  }, [score]);

  const startGame = useCallback(() => {
    ensureAudio();
    stopLoops();
    scoreRef.current = 0;
    setScore(0);
    setTimeLeft(ROUND_SECONDS);
    setFruits([]);
    setBursts([]);
    phaseRef.current = "playing";
    setPhase("playing");

    const startNow = performance.now();
    endTimeRef.current = startNow + ROUND_SECONDS * 1000;
    lastFrameRef.current = startNow;

    // Immediate opening volley from different sides
    spawnFruit();
    window.setTimeout(() => {
      if (phaseRef.current === "playing") spawnFruit();
    }, 240);

    spawnTimerRef.current = window.setInterval(() => {
      if (phaseRef.current !== "playing") return;
      spawnFruit();
      if (Math.random() < 0.35) {
        spawnFruit();
      }
    }, 620);

    const tick = (now: number) => {
      if (phaseRef.current !== "playing") return;

      const dt = Math.min((now - lastFrameRef.current) / 1000, 0.08);
      lastFrameRef.current = now;

      const remaining = Math.max(0, (endTimeRef.current - now) / 1000);
      setTimeLeft(remaining);

      setFruits((prev) =>
        prev
          .map((f) => ({
            ...f,
            x: f.x + f.vx * dt,
            y: f.y + f.vy * dt,
            rotation: f.rotation + f.spin * dt,
          }))
          .filter((f) => f.x > -20 && f.x < 120 && f.y > -24 && f.y < 124)
      );

      if (remaining <= 0) {
        finishGame(scoreRef.current);
        return;
      }

      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
  }, [ensureAudio, finishGame, spawnFruit, stopLoops]);

  const handleSlice = (fruit: FlyingFruit) => {
    if (phaseRef.current !== "playing") return;

    playSliceSound();
    setFruits((prev) => prev.filter((f) => f.id !== fruit.id));
    setScore((prev) => {
      const next = prev + 1;
      scoreRef.current = next;
      return next;
    });

    const burstId = nextIdRef.current++;
    const dropCount = 10;
    const drops: JuiceDrop[] = Array.from({ length: dropCount }, (_, i) => {
      const angle = (Math.PI * 2 * i) / dropCount + (Math.random() - 0.5) * 0.45;
      const dist = 42 + Math.random() * 48;
      return {
        tx: Math.round(Math.cos(angle) * dist),
        ty: Math.round(Math.sin(angle) * dist),
        size: 7 + Math.floor(Math.random() * 10),
        color: i % 3 === 0 ? "#fff6e5" : fruit.color,
      };
    });

    setBursts((prev) => [
      ...prev,
      {
        id: burstId,
        x: fruit.x,
        y: fruit.y,
        color: fruit.color,
        label: `+1`,
        drops,
      },
    ]);

    window.setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== burstId));
    }, 680);
  };

  const progressPercent = (timeLeft / ROUND_SECONDS) * 100;

  return (
    <section className="mx-auto max-w-5xl px-6 py-14 sm:py-20">
      {/* Header Copy */}
      <div className="mb-10 flex flex-col justify-between gap-4 border-b border-[#d8d1c5] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] tracking-[0.28em] text-[#b95d42]">
            MINI GAME · 互動小遊戲
          </p>
          <h1 className="mt-2 font-serif text-3xl font-medium tracking-[0.1em] text-[#252320] sm:text-4xl">
            旬果忍者挑戰
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <p className="text-xs tracking-[0.1em] text-[#6e675d]">
            每局 {ROUND_SECONDS} 秒・用滑鼠點擊從四面八方飛來的水果即可得分
          </p>
          <button
            type="button"
            onClick={() => setSoundEnabled((prev) => !prev)}
            className="cursor-pointer border border-[#d8d1c5] bg-[#fbf9f4] px-3.5 py-1.5 text-[11px] tracking-[0.14em] text-[#252320] transition hover:border-[#252320]"
          >
            {soundEnabled ? "🔊 音效開" : "🔇 音效關"}
          </button>
        </div>
      </div>

      {/* Score & Timer HUD */}
      <div className="mb-4 grid grid-cols-3 border border-[#d8d1c5] bg-[#fbf9f4]">
        <div className="border-r border-[#d8d1c5] px-4 py-3 text-center">
          <p className="text-[10px] tracking-[0.24em] text-[#6e675d]">
            得分 SCORE
          </p>
          <p className="mt-1 font-serif text-2xl font-semibold text-[#252320] sm:text-3xl">
            {score}
          </p>
        </div>
        <div className="border-r border-[#d8d1c5] px-4 py-3 text-center">
          <p className="text-[10px] tracking-[0.24em] text-[#6e675d]">
            剩餘時間 TIME
          </p>
          <p
            className={`mt-1 font-serif text-2xl font-semibold sm:text-3xl ${
              phase === "playing" && timeLeft <= 5
                ? "text-[#b95d42]"
                : "text-[#252320]"
            }`}
          >
            {timeLeft.toFixed(1)}s
          </p>
        </div>
        <div className="px-4 py-3 text-center">
          <p className="text-[10px] tracking-[0.24em] text-[#6e675d]">
            最高紀錄 BEST
          </p>
          <p className="mt-1 font-serif text-2xl font-semibold text-[#586952] sm:text-3xl">
            {bestScore}
          </p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-5 h-1.5 w-full overflow-hidden bg-[#e4ddd1]">
        <div
          className={`h-full transition-[width] duration-75 ${
            timeLeft <= 5 && phase === "playing"
              ? "bg-[#b95d42]"
              : "bg-[#252320]"
          }`}
          style={{ width: `${Math.max(0, Math.min(100, progressPercent))}%` }}
        />
      </div>

      {/* Game Arena */}
      <div
        className="relative aspect-[16/10] min-h-[380px] w-full select-none overflow-hidden border border-[#252320] bg-[#efe9de] shadow-[0_20px_50px_rgba(37,35,32,0.08)]"
        style={{
          backgroundImage:
            "radial-gradient(rgba(37, 35, 32, 0.08) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      >
        {/* Decorative Corner Marks */}
        <span className="pointer-events-none absolute left-4 top-4 text-[10px] tracking-[0.24em] text-[#6e675d]/60">
          KUDAMONO ARENA
        </span>
        <span className="pointer-events-none absolute bottom-4 right-4 text-[10px] tracking-[0.24em] text-[#6e675d]/60">
          {ROUND_SECONDS}S CHALLENGE
        </span>

        {/* Flying Fruits */}
        {fruits.map((fruit) => (
          <button
            key={fruit.id}
            type="button"
            onPointerDown={() => handleSlice(fruit)}
            aria-label={`點擊${fruit.name}得分`}
            className="absolute -translate-x-1/2 -translate-y-1/2 cursor-crosshair overflow-hidden rounded-full border-2 border-[#fbf9f4] shadow-[0_10px_22px_rgba(37,35,32,0.22)] transition-transform active:scale-90"
            style={{
              left: `${fruit.x}%`,
              top: `${fruit.y}%`,
              width: `${fruit.size}px`,
              height: `${fruit.size}px`,
              transform: `translate(-50%, -50%) rotate(${fruit.rotation}deg)`,
            }}
          >
            <Image
              src={fruit.image}
              alt={fruit.name}
              fill
              sizes="90px"
              draggable={false}
              className="pointer-events-none object-cover"
            />
          </button>
        ))}

        {/* Juice Splash & Score Pop Bursts */}
        {bursts.map((burst) => (
          <div
            key={burst.id}
            className="pointer-events-none absolute"
            style={{
              left: `${burst.x}%`,
              top: `${burst.y}%`,
            }}
          >
            {/* Expanding juice splash ring */}
            <span
              className="animate-juice-ring absolute h-16 w-16 rounded-full"
              style={{
                backgroundColor: `${burst.color}40`,
                border: `2px solid ${burst.color}`,
              }}
            />

            {/* Radial flying juice droplets */}
            {burst.drops.map((drop, idx) => (
              <span
                key={idx}
                className="animate-juice-drop absolute rounded-full"
                style={
                  {
                    width: `${drop.size}px`,
                    height: `${drop.size}px`,
                    backgroundColor: drop.color,
                    "--tx": `${drop.tx}px`,
                    "--ty": `${drop.ty}px`,
                  } as React.CSSProperties
                }
              />
            ))}

            {/* Rising +1 score indicator */}
            <span
              className="animate-score-pop absolute font-serif text-2xl font-bold drop-shadow-sm"
              style={{ color: burst.color }}
            >
              {burst.label}
            </span>
          </div>
        ))}

        {/* Idle Overlay */}
        {phase === "idle" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#f6f2ea]/88 px-6 text-center backdrop-blur-[2px]">
            <p className="text-[11px] tracking-[0.28em] text-[#b95d42]">
              READY TO SLICE
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium tracking-[0.1em] text-[#252320]">
              準備好了嗎？
            </h2>
            <p className="mt-3 max-w-md text-sm leading-[1.9] tracking-[0.06em] text-[#6e675d]">
              水果會從上下左右四面八方飛入畫面，
              <br />
              在 {ROUND_SECONDS} 秒內盡可能用滑鼠點擊水果得分吧！
            </p>
            <button
              type="button"
              onClick={startGame}
              className="mt-7 cursor-pointer border border-[#252320] bg-[#252320] px-9 py-3.5 text-xs tracking-[0.24em] text-[#fbf9f4] transition hover:border-[#b95d42] hover:bg-[#b95d42]"
            >
              開始遊戲
            </button>
          </div>
        )}

        {/* Ended Overlay */}
        {phase === "ended" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#f6f2ea]/92 px-6 text-center backdrop-blur-[2px]">
            <p className="text-[11px] tracking-[0.28em] text-[#b95d42]">
              TIME&apos;S UP
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium tracking-[0.1em] text-[#252320]">
              時間到！得分 {score} 分
            </h2>
            <p className="mt-3 max-w-md text-sm leading-[1.9] tracking-[0.06em] text-[#6e675d]">
              {getRankComment(score)}
            </p>
            <p className="mt-2 text-xs tracking-[0.16em] text-[#586952]">
              目前最高紀錄：{bestScore} 分
            </p>
            <button
              type="button"
              onClick={startGame}
              className="mt-7 cursor-pointer border border-[#b95d42] bg-[#b95d42] px-9 py-3.5 text-xs tracking-[0.24em] text-[#fbf9f4] transition hover:border-[#252320] hover:bg-[#252320]"
            >
              再玩一次
            </button>
          </div>
        )}
      </div>

      {/* Tips Row */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-xs tracking-[0.08em] text-[#6e675d]">
        <span>※ 提示：點擊水果瞬間即可得分，手機與電腦觸控皆可遊玩。</span>
        <span>
          參與果物：愛文芒果、黑珍珠蓮霧、玉荷包荔枝、金鑽鳳梨、鳳梨釋迦、麻豆文旦
        </span>
      </div>
    </section>
  );
}
