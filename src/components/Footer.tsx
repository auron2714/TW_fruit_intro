export default function Footer() {
  return (
    <footer
      id="footer"
      className="border-t border-[#252320] bg-[#efe9de] text-[#252320]"
    >
      <div className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          {/* Brand Colophon */}
          <div className="md:col-span-5">
            <p className="font-serif text-2xl font-medium tracking-[0.22em]">
              果物誌
            </p>
            <p className="mt-1 text-[11px] tracking-[0.28em] text-[#6e675d]">
              KUDAMONO · TAIWAN FRUIT JOURNAL
            </p>
            <p className="mt-5 max-w-sm text-xs leading-[2] tracking-[0.06em] text-[#6e675d]">
              以四季為章節，走訪台灣各地果園，用安靜溫潤的文字與攝影，
              記錄每一顆果實最真實的風土與甜美時刻。
            </p>
          </div>

          {/* Contents Links */}
          <div className="md:col-span-3">
            <p className="mb-4 text-[10px] tracking-[0.28em] text-[#b95d42]">
              CONTENTS
            </p>
            <ul className="space-y-3 text-xs tracking-[0.16em] text-[#252320]">
              <li>
                <a href="/#top" className="transition hover:text-[#b95d42]">
                  封面特集
                </a>
              </li>
              <li>
                <a href="/#fruits" className="transition hover:text-[#b95d42]">
                  旬果選集
                </a>
              </li>
              <li>
                <a href="/#terroir" className="transition hover:text-[#b95d42]">
                  產地風土
                </a>
              </li>
              <li>
                <a
                  href="/#calendar"
                  className="transition hover:text-[#b95d42]"
                >
                  四季旬果曆
                </a>
              </li>
              <li>
                <a href="/game" className="transition hover:text-[#b95d42]">
                  小遊戲（旬果忍者）
                </a>
              </li>
            </ul>
          </div>

          {/* Editorial Info */}
          <div className="md:col-span-4">
            <p className="mb-4 text-[10px] tracking-[0.28em] text-[#586952]">
              EDITORIAL INFO
            </p>
            <dl className="space-y-2.5 text-xs tracking-[0.08em] text-[#6e675d]">
              <div className="flex gap-4">
                <dt className="w-16 shrink-0 text-[#252320]">發行</dt>
                <dd>果物誌編輯部（季刊）</dd>
              </div>
              <div className="flex gap-4">
                <dt className="w-16 shrink-0 text-[#252320]">編輯室</dt>
                <dd>台南市中西區民權路一段</dd>
              </div>
              <div className="flex gap-4">
                <dt className="w-16 shrink-0 text-[#252320]">聯絡信箱</dt>
                <dd>hello@kudamono.tw</dd>
              </div>
              <div className="flex gap-4">
                <dt className="w-16 shrink-0 text-[#252320]">本期主題</dt>
                <dd>ISSUE 014 — 六種必嚐的島嶼風味</dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Bottom Copyright Rule */}
        <div className="mt-14 flex flex-col items-center justify-between gap-3 border-t border-[#d8d1c5] pt-6 text-[11px] tracking-[0.18em] text-[#6e675d] sm:flex-row">
          <span>© 2026 KUDAMONO TAIWAN. ALL RIGHTS RESERVED.</span>
          <span>Made with seasonal love in Taiwan.</span>
        </div>
      </div>
    </footer>
  );
}
