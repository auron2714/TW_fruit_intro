"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "kudamono_coupon_draws";
const MAX_DRAWS = 4;
const WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const WIN_PROBABILITY = 0.66; // 66%

type DrawResult =
  | { status: "idle" }
  | { status: "drawing" }
  | { status: "win"; code: string }
  | { status: "lose" };

function readTimestamps(): number[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const now = Date.now();
    return parsed
      .filter((t): t is number => typeof t === "number" && now - t < WINDOW_MS)
      .sort((a, b) => a - b);
  } catch {
    return [];
  }
}

function saveTimestamps(timestamps: number[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(timestamps));
  } catch {
    // ignore storage quota errors
  }
}

function generateCouponCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `KUDA90-${suffix}`;
}

function formatCountdown(ms: number): string {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export default function CouponDraw() {
  const [open, setOpen] = useState(false);
  const [timestamps, setTimestamps] = useState<number[]>([]);
  const [now, setNow] = useState<number>(0);
  const [result, setResult] = useState<DrawResult>({ status: "idle" });
  const [copied, setCopied] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Hydrate draw history from localStorage on mount
  useEffect(() => {
    setMounted(true);
    setTimestamps(readTimestamps());
    setNow(Date.now());
  }, []);

  // Tick every second to expire old draws & update countdown
  useEffect(() => {
    const timer = window.setInterval(() => {
      const current = Date.now();
      setNow(current);
      setTimestamps((prev) => {
        const active = prev.filter((t) => current - t < WINDOW_MS);
        if (active.length !== prev.length) {
          saveTimestamps(active);
          return active;
        }
        return prev;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const activeTimestamps = timestamps.filter((t) => now - t < WINDOW_MS);
  const usedCount = activeTimestamps.length;
  const remaining = Math.max(0, MAX_DRAWS - usedCount);
  const isLocked = remaining === 0;
  const nextUnlockMs = isLocked
    ? WINDOW_MS - (now - activeTimestamps[0])
    : 0;

  function handleOpen() {
    const fresh = readTimestamps();
    setTimestamps(fresh);
    setNow(Date.now());
    setResult({ status: "idle" });
    setCopied(false);
    setOpen(true);
  }

  function handleDraw() {
    if (result.status === "drawing") return;
    const currentNow = Date.now();
    const fresh = readTimestamps().filter((t) => currentNow - t < WINDOW_MS);

    if (fresh.length >= MAX_DRAWS) {
      setTimestamps(fresh);
      setNow(currentNow);
      return;
    }

    const updated = [...fresh, currentNow];
    saveTimestamps(updated);
    setTimestamps(updated);
    setNow(currentNow);
    setCopied(false);
    setResult({ status: "drawing" });

    const isWin = Math.random() < WIN_PROBABILITY;
    window.setTimeout(() => {
      if (isWin) {
        setResult({ status: "win", code: generateCouponCode() });
      } else {
        setResult({ status: "lose" });
      }
    }, 900);
  }

  async function handleCopy(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <>
      {/* Magazine Feature Strip with Draw Button */}
      <section className="border-y border-[#d8d1c5] bg-[#efe9de]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-6 py-12 sm:flex-row sm:items-center">
          <div>
            <p className="text-[11px] tracking-[0.28em] text-[#b95d42]">
              READER&apos;S GIFT · 讀者小禮
            </p>
            <h2 className="mt-2 font-serif text-2xl font-medium tracking-[0.08em] text-[#252320]">
              試試手氣，抽取 9 折旬果優惠券
            </h2>
            <p className="mt-2 text-xs tracking-[0.08em] text-[#6e675d]">
              中獎機率 66%・每 10 分鐘限抽 {MAX_DRAWS} 次
              {mounted && (
                <span className="ml-3 border-l border-[#d8d1c5] pl-3 text-[#252320]">
                  剩餘 {remaining} / {MAX_DRAWS} 次
                  {isLocked && `（${formatCountdown(nextUnlockMs)} 後恢復）`}
                </span>
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={handleOpen}
            className="cursor-pointer border border-[#b95d42] bg-[#b95d42] px-7 py-3.5 text-xs tracking-[0.22em] text-[#fbf9f4] transition hover:bg-[#252320] hover:border-[#252320]"
          >
            立即抽獎 🎁
          </button>
        </div>
      </section>

      {/* Editorial Modal */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#252320]/45 px-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="coupon-modal-title"
          onClick={() => setOpen(false)}
        >
          <div
            className="relative w-full max-w-md border border-[#252320] bg-[#fbf9f4] p-8 shadow-[0_24px_60px_rgba(37,35,32,0.2)]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="關閉視窗"
              className="absolute right-4 top-4 h-8 w-8 cursor-pointer text-sm text-[#6e675d] transition hover:text-[#252320]"
            >
              ✕
            </button>

            <p className="text-[10px] tracking-[0.28em] text-[#b95d42]">
              LUCKY DRAW
            </p>
            <h3
              id="coupon-modal-title"
              className="mt-1.5 font-serif text-2xl font-medium tracking-[0.1em] text-[#252320]"
            >
              果物誌 9 折抽獎
            </h3>
            <p className="mt-2 text-xs leading-[1.8] tracking-[0.06em] text-[#6e675d]">
              每次抽獎有 66% 機率獲得全館台灣旬果 9 折優惠券。
              <br />
              每 10 分鐘內最多可抽獎 {MAX_DRAWS} 次。
            </p>

            {/* Result Display Box */}
            <div className="my-6 flex min-h-[138px] flex-col items-center justify-center border border-dashed border-[#d8d1c5] bg-[#f6f2ea] px-5 py-6 text-center">
              {result.status === "idle" && (
                <p className="font-serif text-base tracking-[0.12em] text-[#6e675d]">
                  {isLocked
                    ? "已達本時段抽獎上限"
                    : "點擊下方按鈕開始抽獎"}
                </p>
              )}

              {result.status === "drawing" && (
                <div className="flex flex-col items-center gap-3">
                  <span className="h-7 w-7 animate-spin rounded-full border-2 border-[#d8d1c5] border-t-[#b95d42]" />
                  <p className="text-xs tracking-[0.2em] text-[#6e675d]">
                    抽選中⋯⋯
                  </p>
                </div>
              )}

              {result.status === "win" && (
                <div className="w-full">
                  <p className="text-[11px] tracking-[0.24em] text-[#b95d42]">
                    CONGRATULATIONS
                  </p>
                  <p className="mt-1 font-serif text-lg font-medium tracking-[0.1em] text-[#252320]">
                    恭喜獲得 9 折優惠券！
                  </p>
                  <div className="mt-3 flex items-center justify-center gap-2">
                    <code className="border border-[#252320] bg-[#fbf9f4] px-3 py-1.5 font-mono text-sm tracking-[0.14em] text-[#252320]">
                      {result.code}
                    </code>
                    <button
                      type="button"
                      onClick={() => handleCopy(result.code)}
                      className="cursor-pointer border border-[#252320] bg-[#252320] px-3 py-1.5 text-[11px] tracking-[0.14em] text-[#fbf9f4] transition hover:border-[#b95d42] hover:bg-[#b95d42]"
                    >
                      {copied ? "已複製" : "複製"}
                    </button>
                  </div>
                </div>
              )}

              {result.status === "lose" && (
                <div>
                  <p className="text-[11px] tracking-[0.24em] text-[#6e675d]">
                    TRY AGAIN
                  </p>
                  <p className="mt-1.5 font-serif text-lg tracking-[0.1em] text-[#252320]">
                    這次差一點點
                  </p>
                  <p className="mt-1 text-xs text-[#6e675d]">
                    {remaining > 0
                      ? `本時段還有 ${remaining} 次機會，再試試看吧！`
                      : `已達 ${MAX_DRAWS} 次上限，請於 ${formatCountdown(nextUnlockMs)} 後再來。`}
                  </p>
                </div>
              )}
            </div>

            {/* Quota Status & Action */}
            <div className="flex items-center justify-between text-[11px] tracking-[0.14em] text-[#6e675d]">
              <span>
                剩餘次數：
                <strong className="ml-1 font-medium text-[#252320]">
                  {remaining} / {MAX_DRAWS}
                </strong>
              </span>
              {isLocked && (
                <span className="text-[#b95d42]">
                  {formatCountdown(nextUnlockMs)} 後可再抽
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleDraw}
              disabled={isLocked || result.status === "drawing"}
              className={`mt-4 w-full py-3.5 text-xs tracking-[0.24em] transition ${
                isLocked || result.status === "drawing"
                  ? "cursor-not-allowed border border-[#d8d1c5] bg-[#e8e2d8] text-[#6e675d]"
                  : "cursor-pointer border border-[#252320] bg-[#252320] text-[#fbf9f4] hover:border-[#b95d42] hover:bg-[#b95d42]"
              }`}
            >
              {result.status === "drawing"
                ? "抽選中⋯"
                : isLocked
                  ? `已達上限（${formatCountdown(nextUnlockMs)} 後恢復）`
                  : "開始抽獎"}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
