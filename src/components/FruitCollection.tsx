"use client";

import { useState } from "react";
import Image from "next/image";

type SeasonKey = "all" | "spring" | "summer" | "autumn" | "winter";

type FruitItem = {
  no: string;
  name: string;
  enName: string;
  origin: string;
  season: string;
  tag: string;
  seasons: Exclude<SeasonKey, "all">[];
  image: string;
  note: string;
  sweetness: number;
  acidity: number;
  aroma: number;
};

const SEASON_FILTERS: { key: SeasonKey; label: string; sub: string }[] = [
  { key: "all", label: "全部", sub: "ALL" },
  { key: "spring", label: "春季", sub: "SPRING" },
  { key: "summer", label: "夏季", sub: "SUMMER" },
  { key: "autumn", label: "秋季", sub: "AUTUMN" },
  { key: "winter", label: "冬季", sub: "WINTER" },
];

const FRUITS: FruitItem[] = [
  {
    no: "01",
    name: "愛文芒果",
    enName: "Irwin Mango",
    origin: "台南・玉井",
    season: "5月 — 7月",
    tag: "盛夏",
    seasons: ["summer"],
    image: "/images/mango.jpg",
    note: "向陽坡地孕育出的濃郁果香，果肉細緻無絲，入口如融化的夏日蜜糖，帶著清亮的熱帶尾韻。",
    sweetness: 5,
    acidity: 2,
    aroma: 5,
  },
  {
    no: "02",
    name: "黑珍珠蓮霧",
    enName: "Wax Apple",
    origin: "屏東・林邊",
    season: "12月 — 4月",
    tag: "冬春",
    seasons: ["winter", "spring"],
    image: "/images/wax-apple.jpg",
    note: "沿海鹹風與溫差造就的深紅果皮，咬下清脆多汁、微甜帶潤，是台灣冬季最迷人的水分風景。",
    sweetness: 4,
    acidity: 1,
    aroma: 3,
  },
  {
    no: "03",
    name: "玉荷包荔枝",
    enName: "Yu Her Pau Lychee",
    origin: "高雄・大樹",
    season: "5月 — 6月",
    tag: "初夏",
    seasons: ["summer"],
    image: "/images/lychee.jpg",
    note: "綠中帶紅的薄殼下，藏著晶瑩飽滿的果肉與極小的果核，酸甜平衡得恰到好處，花香撲鼻。",
    sweetness: 5,
    acidity: 3,
    aroma: 5,
  },
  {
    no: "04",
    name: "金鑽鳳梨",
    enName: "Golden Diamond",
    origin: "嘉義・民雄",
    season: "3月 — 6月",
    tag: "春夏",
    seasons: ["spring", "summer"],
    image: "/images/pineapple.jpg",
    note: "果心細嫩可直接入口，酸度柔和不咬舌，豐盈果汁裡透著陽光曬過的明亮果酸與焦糖香氣。",
    sweetness: 4,
    acidity: 3,
    aroma: 4,
  },
  {
    no: "05",
    name: "鳳梨釋迦",
    enName: "Atemoya",
    origin: "台東・太麻里",
    season: "11月 — 3月",
    tag: "隆冬",
    seasons: ["winter", "spring"],
    image: "/images/sugar-apple.jpg",
    note: "太平洋海風輕拂出的乳白果肉，口感綿密滑順、近似冰淇淋，淡淡鳳梨清香令人難忘。",
    sweetness: 5,
    acidity: 2,
    aroma: 4,
  },
  {
    no: "06",
    name: "麻豆文旦",
    enName: "Madou Pomelo",
    origin: "台南・麻豆",
    season: "8月 — 10月",
    tag: "仲秋",
    seasons: ["autumn"],
    image: "/images/pomelo.jpg",
    note: "老欉結出的細緻米粒果肉，辭水後滋味更顯溫潤甘醇，柚香清雅，是中秋餐桌不可或缺的季節記憶。",
    sweetness: 3,
    acidity: 3,
    aroma: 5,
  },
];

function RatingDots({ value }: { value: number }) {
  return (
    <span className="inline-flex items-center gap-1" aria-label={`${value} 分`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          className={`h-1.5 w-1.5 rounded-full ${
            n <= value ? "bg-[#252320]" : "bg-[#d8d1c5]"
          }`}
        />
      ))}
    </span>
  );
}

export default function FruitCollection() {
  const [activeSeason, setActiveSeason] = useState<SeasonKey>("all");

  const filteredFruits =
    activeSeason === "all"
      ? FRUITS
      : FRUITS.filter((fruit) => fruit.seasons.includes(activeSeason));

  return (
    <section id="fruits" className="mx-auto max-w-6xl px-6 py-24">
      <div className="mb-12 flex flex-col justify-between gap-6 border-b border-[#d8d1c5] pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-[11px] tracking-[0.28em] text-[#b95d42]">
            SEASONAL SELECTION
          </p>
          <h2 className="mt-2 font-serif text-3xl font-medium tracking-[0.1em]">
            旬果選集
          </h2>
        </div>

        {/* Season Filter Buttons */}
        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label="依季節篩選水果"
        >
          {SEASON_FILTERS.map((filter) => {
            const isActive = activeSeason === filter.key;
            return (
              <button
                key={filter.key}
                type="button"
                onClick={() => setActiveSeason(filter.key)}
                className={`cursor-pointer border px-4 py-2 text-xs tracking-[0.18em] transition ${
                  isActive
                    ? "border-[#252320] bg-[#252320] text-[#fbf9f4]"
                    : "border-[#d8d1c5] bg-transparent text-[#6e675d] hover:border-[#252320] hover:text-[#252320]"
                }`}
              >
                {filter.label}
                <span
                  className={`ml-1.5 hidden text-[9px] tracking-[0.14em] sm:inline ${
                    isActive ? "text-[#fbf9f4]/70" : "text-[#6e675d]/60"
                  }`}
                >
                  {filter.sub}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mb-8 flex items-center justify-between text-[11px] tracking-[0.2em] text-[#6e675d]">
        <span>
          顯示 {filteredFruits.length} / {FRUITS.length} 款旬果
        </span>
        <span>
          {SEASON_FILTERS.find((f) => f.key === activeSeason)?.label}專題
        </span>
      </div>

      <div className="grid grid-cols-1 gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
        {filteredFruits.map((fruit) => (
          <article
            key={fruit.no}
            className="group flex flex-col border-t border-[#252320] pt-4"
          >
            <div className="mb-3 flex items-center justify-between text-[11px] tracking-[0.2em] text-[#6e675d]">
              <span>NO.{fruit.no}</span>
              <span>{fruit.tag}</span>
            </div>

            {/* Real Editorial Fruit Photo */}
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#efe9de]">
              <Image
                src={fruit.image}
                alt={`${fruit.name}（${fruit.origin}）`}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="object-cover transition duration-700 group-hover:scale-105"
              />
              <span className="absolute bottom-3 left-3 bg-[#fbf9f4]/92 px-2.5 py-1 text-[10px] tracking-[0.18em] text-[#252320]">
                {fruit.origin}
              </span>
              <span className="absolute right-3 top-3 bg-[#252320]/65 px-2 py-0.5 text-[10px] tracking-[0.16em] text-[#fbf9f4]">
                {fruit.season}
              </span>
            </div>

            <div className="mt-5 flex flex-1 flex-col">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-serif text-xl font-medium tracking-[0.08em]">
                  {fruit.name}
                </h3>
                <span className="text-[11px] tracking-[0.1em] text-[#6e675d]">
                  {fruit.enName}
                </span>
              </div>

              <p className="mt-3 flex-1 text-sm leading-[1.9] tracking-[0.04em] text-[#6e675d]">
                {fruit.note}
              </p>

              {/* Flavor Profile */}
              <div className="mt-5 grid grid-cols-3 gap-2 border-t border-[#d8d1c5] pt-4 text-[11px] tracking-[0.12em] text-[#6e675d]">
                <div className="flex flex-col gap-1.5">
                  <span>甜度</span>
                  <RatingDots value={fruit.sweetness} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <span>酸度</span>
                  <RatingDots value={fruit.acidity} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <span>香氣</span>
                  <RatingDots value={fruit.aroma} />
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
