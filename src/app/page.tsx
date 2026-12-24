import Image from "next/image";
import FruitCollection from "@/components/FruitCollection";
import CouponDraw from "@/components/CouponDraw";

const SEASONS = [
  {
    season: "春 SPRING",
    months: "3 — 5月",
    fruits: "金鑽鳳梨、高接梨、黑珍珠蓮霧尾聲、枇杷",
  },
  {
    season: "夏 SUMMER",
    months: "6 — 8月",
    fruits: "愛文芒果、玉荷包荔枝、紅肉火龍果、小玉西瓜",
  },
  {
    season: "秋 AUTUMN",
    months: "9 — 11月",
    fruits: "麻豆文旦、甜柿、帝王芭樂、東勢新興梨",
  },
  {
    season: "冬 WINTER",
    months: "12 — 2月",
    fruits: "鳳梨釋迦、大湖草莓、茂谷柑、蜜棗",
  },
];

export default function Home() {
  return (
    <main id="top" className="bg-[#f6f2ea] text-[#252320]">
        {/* Editorial Magazine Cover */}
        <section className="border-b border-[#d8d1c5]">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-stretch lg:grid-cols-12">
            {/* Left Copy Column */}
            <div className="flex flex-col justify-between px-6 py-16 lg:col-span-7 lg:border-r lg:border-[#d8d1c5] lg:px-10 lg:py-24">
              <div className="flex items-center justify-between text-[11px] tracking-[0.26em] text-[#6e675d]">
                <span>ISSUE 014</span>
                <span>TAIWAN FRUIT JOURNAL · 2026</span>
              </div>

              <div className="my-14">
                <p className="mb-5 text-xs tracking-[0.3em] text-[#b95d42]">
                  季節の果物特集
                </p>
                <h1 className="font-serif text-4xl font-medium leading-[1.35] tracking-[0.06em] text-[#252320] sm:text-5xl">
                  把島嶼的陽光，
                  <br />
                  切進日常的餐桌。
                </h1>
                <p className="mt-7 max-w-lg text-sm leading-[2] tracking-[0.06em] text-[#6e675d]">
                  從南國玉井的盛夏愛文，到台東太麻里海風裡的鳳梨釋迦。
                  我們以四季為章節，走訪台灣各座果園，記錄每一顆果實最飽滿的時刻與風土滋味。
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-6">
                <a
                  href="#fruits"
                  className="border border-[#252320] bg-[#252320] px-7 py-3 text-xs tracking-[0.22em] text-[#fbf9f4] transition hover:border-[#b95d42] hover:bg-[#b95d42]"
                >
                  閱讀旬果選集
                </a>
                <a
                  href="#calendar"
                  className="border-b border-[#252320] pb-1 text-xs tracking-[0.2em] text-[#252320] transition hover:border-[#b95d42] hover:text-[#b95d42]"
                >
                  查看四季果曆 →
                </a>
              </div>
            </div>

            {/* Right Visual Cover Frame */}
            <div className="flex items-center justify-center bg-[#efe9de] px-8 py-16 lg:col-span-5 lg:px-12">
              <div className="relative flex aspect-[3/4] w-full max-w-sm flex-col justify-between overflow-hidden border border-[#252320]/20 bg-[#fbf9f4] shadow-[0_20px_50px_rgba(37,35,32,0.08)]">
                <Image
                  src="/images/cover.jpg"
                  alt="台灣四季旬果攝影封面"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-[#252320]/25 via-transparent to-[#252320]/55" />

                <div className="relative z-10 flex items-start justify-between p-6 text-[#fbf9f4]">
                  <span className="text-[10px] tracking-[0.28em]">
                    NO. 014
                  </span>
                  <span className="writing-vertical font-serif text-sm tracking-[0.35em] drop-shadow">
                    台灣旬果選
                  </span>
                </div>

                <div className="relative z-10 p-6 text-[#fbf9f4]">
                  <p className="text-[10px] tracking-[0.26em] text-[#fbf9f4]/85">
                    FORMOSA HARVEST
                  </p>
                  <p className="mt-1.5 font-serif text-lg tracking-[0.12em]">
                    六種必嚐的島嶼風味
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Featured Fruits Section with Season Filters */}
        <FruitCollection />

        {/* Terroir Editorial Spread */}
        <section
          id="terroir"
          className="border-y border-[#d8d1c5] bg-[#fbf9f4]"
        >
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-6 py-24 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <p className="text-[11px] tracking-[0.28em] text-[#586952]">
                TERROIR &amp; CLIMATE
              </p>
              <h2 className="mt-3 font-serif text-3xl font-medium leading-[1.45] tracking-[0.08em]">
                為什麼台灣的水果，
                <br />
                總讓人念念不忘？
              </h2>
              <div className="mt-6 h-px w-14 bg-[#b95d42]" />
            </div>

            <div className="grid grid-cols-1 gap-8 sm:grid-cols-3 lg:col-span-7">
              <div className="border-l border-[#d8d1c5] pl-5">
                <p className="font-serif text-3xl text-[#b95d42]">01</p>
                <h3 className="mt-3 font-serif text-base font-medium tracking-[0.08em]">
                  立體地形
                </h3>
                <p className="mt-2 text-xs leading-[1.9] text-[#6e675d]">
                  平原、丘陵與高山並存，讓熱帶與溫帶果樹在同一座島嶼各自找到最合適的海拔與日夜溫差。
                </p>
              </div>
              <div className="border-l border-[#d8d1c5] pl-5">
                <p className="font-serif text-3xl text-[#586952]">02</p>
                <h3 className="mt-3 font-serif text-base font-medium tracking-[0.08em]">
                  豐沛日照
                </h3>
                <p className="mt-2 text-xs leading-[1.9] text-[#6e675d]">
                  北回歸線橫貫而過，充足的陽光與季風雨水交替，讓果實累積出層次鮮明的糖分與果酸。
                </p>
              </div>
              <div className="border-l border-[#d8d1c5] pl-5">
                <p className="font-serif text-3xl text-[#7d5d1a]">03</p>
                <h3 className="mt-3 font-serif text-base font-medium tracking-[0.08em]">
                  職人工藝
                </h3>
                <p className="mt-2 text-xs leading-[1.9] text-[#6e675d]">
                  從疏果、套袋到草生栽培，一代代果農用時間與手感照顧每一棵樹，成就細膩不膩口的風味。
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Reader's Coupon Draw */}
        <CouponDraw />

        {/* Seasonal Harvest Calendar */}
        <section id="calendar" className="mx-auto max-w-6xl px-6 py-24">
          <div className="mb-12">
            <p className="text-[11px] tracking-[0.28em] text-[#b95d42]">
              HARVEST CALENDAR
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium tracking-[0.1em]">
              四季旬果曆
            </h2>
          </div>

          <div className="divide-y divide-[#d8d1c5] border-y border-[#252320]">
            {SEASONS.map((item) => (
              <div
                key={item.season}
                className="grid grid-cols-1 gap-3 py-6 sm:grid-cols-12 sm:items-center"
              >
                <div className="font-serif text-lg tracking-[0.12em] sm:col-span-3">
                  {item.season}
                </div>
                <div className="text-xs tracking-[0.2em] text-[#b95d42] sm:col-span-2">
                  {item.months}
                </div>
                <div className="text-sm tracking-[0.06em] text-[#6e675d] sm:col-span-7">
                  {item.fruits}
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
  );
}
